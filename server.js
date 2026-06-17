import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  getMongoDB, 
  getOrCreateWorkspaceState, 
  saveWorkspaceState,
  getFallbackInfo
} from "./src/services/db.js";

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(express.json());

  // API Route for Academic AI Coach
  app.post("/api/ai-coach", async (req, res) => {
    try {
      const { projectId, prompt, context } = req.body;
      
      // Safe lookup for a valid API key, automatically ignoring dummy values
      const getValidApiKey = () => {
        const candidateKeys = [process.env.GEMINI_API_KEY, process.env.AI_API_KEY];
        for (const key of candidateKeys) {
          if (
            key &&
            key.trim() !== "" &&
            !key.startsWith("MY_") &&
            !key.startsWith("YOUR_") &&
            key !== "placeholder" &&
            key !== "undefined" &&
            key !== "null"
          ) {
            return key;
          }
        }
        return null;
      };

      const apiKey = getValidApiKey();
      if (!apiKey) {
        return res.status(400).json({ 
          error: "The API key is not configured. Please supply your API key in Settings > Secrets." 
        });
      }
      
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      
      const systemInstruction = `You are the Expert Data Science Coach/Tutor at Code Alpha, a premier EdTech startup that bridges the gap between academic knowledge and industry expectations.
Your mission is to guide active interns through their curriculum projects by explaining concepts clearly, answering doubts, and providing premium, correct Python scripts using standard tools (pandas, numpy, scikit-learn, matplotlib, seaborn, statsmodels, nltk, textblob) that they can use in their local notebooks.
Base system configurations can be persisted or initialized inside MongoDB seamlessly.

The active project:
Project ID: ${projectId}
Interactive Trainer State Context: ${JSON.stringify(context)}

Guidelines:
1. Speak as a supportive, expert mentor from Code Alpha.
2. Provide clean, well-commented Python code blocks.
3. Be strictly helpful and focus on helping them "Learn and Grow" to complete their portfolio tasks. Keep it concise but insightful!`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });
      
      res.json({ text: response.text });
    } catch (error) {
      console.error("AI Tutor Coach Error:", error);
      res.status(500).json({ error: error.message || "An error occurred with the AI Tutor." });
    }
  });

  // ========== MONGODB API ENDPOINTS ==========

  // REGISTER USER endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ success: false, error: "Please input your Full Name, Email, and Password." });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");

      // Check if user already exists
      const existingUser = await usersCol.findOne({ email: email.toLowerCase().trim() });
      if (existingUser) {
        return res.status(400).json({ success: false, error: "Email is already registered. Please proceed to log in." });
      }

      const newUser = {
        name,
        email: email.toLowerCase().trim(),
        password, // stored as simple plaintext for standard educational sandbox credentials verification
        appliedForInternship: false,
        internshipDetails: null,
        createdAt: new Date().toISOString()
      };

      await usersCol.insertOne(newUser);

      res.json({
        success: true,
        user: {
          name: newUser.name,
          email: newUser.email,
          appliedForInternship: false,
          internshipDetails: null
        }
      });
    } catch (err) {
      console.error("Register Error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to create user account." });
    }
  });

  // LOGIN USER endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Missing email or password credentials." });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");

      let user = await usersCol.findOne({ email: email.toLowerCase().trim() });

      // If user does not exist in database yet, we look for default preloaded profiles
      if (!user) {
        const presets = [
          { name: "Developer Candidate", email: "sr4802086@gmail.com", password: "alpha123" },
          { name: "Jane Done", email: "jane.done@alphacollege.edu", password: "alpha123" },
          { name: "Alex Rivera", email: "alex.rivera@alphacollege.edu", password: "alpha123" }
        ];

        const preset = presets.find(p => p.email === email.toLowerCase().trim());
        if (preset) {
          // Auto-seed preset user for quick sandbox demonstration
          user = {
            name: preset.name,
            email: preset.email,
            password: preset.password,
            appliedForInternship: false,
            internshipDetails: null,
            createdAt: new Date().toISOString()
          };
          await usersCol.insertOne(user);
        } else {
          return res.status(401).json({ success: false, error: "User account not found. Please register first." });
        }
      }

      // Password verification
      if (user.password !== password) {
        return res.status(401).json({ success: false, error: "Mismatched security key. Please check password." });
      }

      res.json({
        success: true,
        user: {
          name: user.name,
          email: user.email,
          appliedForInternship: user.appliedForInternship || false,
          internshipDetails: user.internshipDetails || null
        }
      });
    } catch (err) {
      console.error("Login Error:", err);
      res.status(500).json({ success: false, error: err.message || "Authentication failed." });
    }
  });

  // GET USER STATUS endpoint
  app.get("/api/auth/user-status", async (req, res) => {
    try {
      const email = req.query.email;
      if (!email) {
        return res.status(400).json({ success: false, error: "Missing email parameter" });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");
      let user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      
      // Dynamic auto-registration fall-back to protect robust localStorage persistent sessions from DB restarts
      if (!user) {
        const presets = [
          { name: "Developer Candidate", email: "sr4802086@gmail.com", password: "alpha123" },
          { name: "Jane Done", email: "jane.done@alphacollege.edu", password: "alpha123" },
          { name: "Alex Rivera", email: "alex.rivera@alphacollege.edu", password: "alpha123" }
        ];
        const preset = presets.find(p => p.email === email.toLowerCase().trim());
        const nameToUse = preset ? preset.name : (email.split("@")[0] || "Candidate");
        
        user = {
          name: nameToUse,
          email: email.toLowerCase().trim(),
          password: preset ? preset.password : "alpha123",
          appliedForInternship: false,
          internshipDetails: null,
          createdAt: new Date().toISOString()
        };
        await usersCol.insertOne(user);
      }

      res.json({
        success: true,
        user: {
          name: user.name,
          email: user.email,
          appliedForInternship: user.appliedForInternship || false,
          internshipDetails: user.internshipDetails || null
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // SUBMIT INTERNSHIP APPLICATION endpoint
  app.post("/api/internship/apply", async (req, res) => {
    try {
      const { email, track, background, github, linkedin, statement } = req.body;
      if (!email || !track) {
        return res.status(400).json({ success: false, error: "Please choose an internship track." });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");

      let user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      
      // Auto-create user if missing to guarantee successful application registration
      if (!user) {
        const presets = [
          { name: "Developer Candidate", email: "sr4802086@gmail.com", password: "alpha123" },
          { name: "Jane Done", email: "jane.done@alphacollege.edu", password: "alpha123" },
          { name: "Alex Rivera", email: "alex.rivera@alphacollege.edu", password: "alpha123" }
        ];
        const preset = presets.find(p => p.email === email.toLowerCase().trim());
        const nameToUse = preset ? preset.name : (email.split("@")[0] || "Candidate");
        
        user = {
          name: nameToUse,
          email: email.toLowerCase().trim(),
          password: preset ? preset.password : "alpha123",
          appliedForInternship: false,
          internshipDetails: null,
          createdAt: new Date().toISOString()
        };
        await usersCol.insertOne(user);
      }

      const internshipDetails = {
        track,
        background: background || "",
        github: github || "",
        linkedin: linkedin || "",
        statement: statement || "",
        appliedAt: new Date().toISOString()
      };

      // update in users collection
      if (typeof usersCol.updateOne === "function") {
        await usersCol.updateOne(
          { email: email.toLowerCase().trim() },
          { $set: { appliedForInternship: true, internshipDetails } }
        );
      } else {
        // Mock DB fallback handler
        const docs = db.collection("users").docs || [];
        const uIdx = docs.findIndex(d => d.email === email.toLowerCase().trim());
        if (uIdx !== -1) {
          docs[uIdx].appliedForInternship = true;
          docs[uIdx].internshipDetails = internshipDetails;
        }
      }

      // Also retrieve the updated user profile to return
      const updatedUser = await usersCol.findOne({ email: email.toLowerCase().trim() }) || {
        name: user.name,
        email: user.email,
        appliedForInternship: true,
        internshipDetails
      };

      // Also add to the public "submissions" collection, which can be viewed in the MongoDB Live Portal and Submission Guidelines Scan
      const submissionsCol = db.collection("submissions");
      await submissionsCol.insertOne({
        student_name: user.name,
        assigned_track: track,
        phase: "Internship Application Received",
        environment: "Cloud Run Live Workspace",
        developer_email: email,
        github: github || "",
        linkedin: linkedin || "",
        timestamp: new Date().toISOString()
      });

      res.json({
        success: true,
        user: {
          name: user.name,
          email: user.email,
          appliedForInternship: true,
          internshipDetails
        }
      });
    } catch (err) {
      console.error("Apply Internship Error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to submit internship application." });
    }
  });

  // Test database connection / status
  app.get("/api/mongodb/status", async (req, res) => {
    const isUriConfigured = !!process.env.MONGODB_URI;
    try {
      const db = await getMongoDB();
      const admin = db.admin();
      const status = await admin.serverStatus();
      const fallbackInfo = getFallbackInfo();
      
      res.json({
        configured: true,
        connected: true,
        databaseName: db.databaseName,
        serverVersion: status.version,
        isInMemoryMock: fallbackInfo.isFellBackToLocal || !isUriConfigured || (process.env.MONGODB_URI && (process.env.MONGODB_URI.includes("localhost") || process.env.MONGODB_URI.includes("127.0.0.1"))),
        isFellBackToLocal: fallbackInfo.isFellBackToLocal,
        fallbackWarning: fallbackInfo.fallbackWarning,
      });
    } catch (err) {
      const fallbackInfo = getFallbackInfo();
      res.json({
        configured: isUriConfigured,
        connected: fallbackInfo.isFellBackToLocal,
        isInMemoryMock: fallbackInfo.isFellBackToLocal,
        isFellBackToLocal: fallbackInfo.isFellBackToLocal,
        fallbackWarning: fallbackInfo.fallbackWarning,
        connectionError: err.message || "Failed to establish active connection to MongoDB server."
      });
    }
  });

  // Read documents from collection
  app.get("/api/mongodb/documents", async (req, res) => {
    try {
      const collectionName = req.query.collection || "submissions";
      const db = await getMongoDB();
      const collection = db.collection(collectionName);
      
      const docs = await collection
        .find({})
        .sort({ timestamp: -1 })
        .limit(30)
        .toArray();
        
      res.json({
        success: true,
        databaseName: db.databaseName,
        collection: collectionName,
        documents: docs
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to query MongoDB collection."
      });
    }
  });

  // Insert a document into a collection
  app.post("/api/mongodb/documents", async (req, res) => {
    try {
      const collectionName = req.body.collection || "submissions";
      const data = req.body.data;
      if (!data) {
        return res.status(400).json({ success: false, error: "Missing document payload" });
      }

      const db = await getMongoDB();
      const collection = db.collection(collectionName);
      
      const docToInsert = {
        ...data,
        timestamp: data.timestamp || new Date().toISOString()
      };
      
      const result = await collection.insertOne(docToInsert);
      res.json({
        success: true,
        databaseName: db.databaseName,
        collection: collectionName,
        insertedId: result.insertedId,
        document: docToInsert
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to insert document into MongoDB collection."
      });
    }
  });

  // Delete a document from a collection
  app.delete("/api/mongodb/documents/:id", async (req, res) => {
    try {
      const collectionName = req.query.collection || "submissions";
      const id = req.params.id;
      if (!id) {
        return res.status(400).json({ success: false, error: "Missing document ID parameter." });
      }

      const db = await getMongoDB();
      const collection = db.collection(collectionName);

      const { ObjectId } = await import("mongodb");
      let query = {};
      if (id.length === 24) {
        query = { _id: new ObjectId(id) };
      } else {
        query = { _id: id };
      }

      const result = await collection.deleteOne(query);
      res.json({
        success: true,
        databaseName: db.databaseName,
        collection: collectionName,
        deletedCount: result.deletedCount
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to delete document from MongoDB collection."
      });
    }
  });

  // Workspace configuration state routes
  app.get("/api/mongodb/workspace", async (req, res) => {
    try {
      const userId = req.query.userId || "sr4802086@gmail.com";
      const state = await getOrCreateWorkspaceState(userId);
      res.json({
        success: true,
        workspace: state
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to retrieve user workspace state"
      });
    }
  });

  app.post("/api/mongodb/workspace", async (req, res) => {
    try {
      const userId = req.body.userId || "sr4802086@gmail.com";
      const payload = req.body.state;
      if (!payload) {
        return res.status(400).json({ success: false, error: "Missing workspace state payload" });
      }

      const result = await saveWorkspaceState(userId, payload);
      res.json({
        success: true,
        ...result
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to save user workspace state"
      });
    }
  });

  // ===========================================
  // INTERNSHIP MODULES PROGRESS & ENROLMENT API
  // ===========================================

  app.get("/api/internship/modules", async (req, res) => {
    try {
      const email = req.query.email;
      if (!email) {
        return res.status(400).json({ success: false, error: "Missing email parameter" });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");
      const user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return res.json({ success: true, enrolledModules: [] });
      }
      res.json({
        success: true,
        enrolledModules: user.enrolledModules || []
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/internship/modules", async (req, res) => {
    try {
      const { email, enrolledModules } = req.body;
      if (!email) {
        return res.status(400).json({ success: false, error: "Missing email parameter" });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");
      
      const user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return res.status(404).json({ success: false, error: "Candidate session records not found." });
      }

      if (typeof usersCol.updateOne === "function") {
        await usersCol.updateOne(
          { email: email.toLowerCase().trim() },
          { $set: { enrolledModules } }
        );
      } else {
        const docs = db.collection("users").docs || [];
        const uIdx = docs.findIndex(d => d.email === email.toLowerCase().trim());
        if (uIdx !== -1) {
          docs[uIdx].enrolledModules = enrolledModules;
        }
      }

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/internship/submissions", async (req, res) => {
    try {
      const email = req.query.email;
      if (!email) {
        return res.status(400).json({ success: false, error: "Missing email parameter" });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");
      const user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return res.json({ success: true, submittedAssignments: [] });
      }

      let submissions = user.submittedAssignments;
      
      // If none exist yet, generate dynamic premium mock assignments to showcase matching statuses
      if (!submissions || submissions.length === 0) {
        const track = (user.internshipDetails && user.internshipDetails.track) || "Data Science Intern";
        if (track === "Data Science Intern") {
          submissions = [
            {
              id: "sub_1",
              moduleId: "ds_eda",
              moduleTitle: "Exploratory Data Analysis & Dataset Cleaning",
              githubUrl: "https://github.com/developer/alpha-data-science",
              notes: "Completed all null handling, built dynamic Pearson correlation Heatmaps and normal distribution curves.",
              status: "Approved",
              submittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
              feedback: "Outstanding work! The dataset cleaning parameters were fully structured, and heatmaps were pristine."
            },
            {
              id: "sub_2",
              moduleId: "ds_viz",
              moduleTitle: "Interactive Data Visualizations & Aesthetics",
              githubUrl: "https://github.com/developer/alpha-data-science",
              notes: "Assembled Dual Axis scaling charts using Recharts library and customized the tooltip styling color codes.",
              status: "Under Review",
              submittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
              feedback: "Automatic code compliance scanner passed. Senior academic evaluator is reviewing custom coordinate triggers."
            }
          ];
        } else if (track === "Machine Learning Engineer") {
          submissions = [
            {
              id: "sub_1",
              moduleId: "ml_regression",
              moduleTitle: "Linear Regression & Curve Fit Optimization",
              githubUrl: "https://github.com/developer/alpha-ml-engineering",
              notes: "Wrote custom gradient descent step calculators in vanilla JS and generated linear trend slopes.",
              status: "Approved",
              submittedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
              feedback: "Brilliant math logic! Tested and verified correct convergence rates."
            },
            {
              id: "sub_2",
              moduleId: "ml_classification",
              moduleTitle: "Logistic Classifiers & Probability Models",
              githubUrl: "https://github.com/developer/alpha-ml-engineering",
              notes: "Added sigmoid mathematics constraints and plotted predictive boundaries for active classifiers.",
              status: "Under Review",
              submittedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
              feedback: "Sigmoid computation verified. Reviewing recall confidence parameters."
            }
          ];
        } else if (track === "NLP & Sentiment Specialist") {
          submissions = [
            {
              id: "sub_1",
              moduleId: "nlp_tok",
              moduleTitle: "Text Tokenization & Parsing Algorithms",
              githubUrl: "https://github.com/developer/alpha-nlp-sentiment",
              notes: "Structured an iterative string token scanner and handled stopword exclusion dictionaries.",
              status: "Approved",
              submittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
              feedback: "Accurate parse tokenization index outputs. Approved."
            }
          ];
        } else {
          submissions = [
            {
              id: "sub_1",
              moduleId: "fin_smoothing",
              moduleTitle: "Fluctuation Smoothing & Volatility Trends",
              githubUrl: "https://github.com/developer/alpha-financial-forecasting",
              notes: "Calculated multi-period EMA values and shaded corresponding Bollinger bands bounds.",
              status: "Approved",
              submittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
              feedback: "Beautiful math loops and smoothed trajectories. Verified."
            }
          ];
        }
      }

      res.json({
        success: true,
        submittedAssignments: submissions
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/internship/submissions", async (req, res) => {
    try {
      const { email, submission } = req.body;
      if (!email || !submission) {
        return res.status(400).json({ success: false, error: "Missing email or submission block" });
      }

      const db = await getMongoDB();
      const usersCol = db.collection("users");
      const user = await usersCol.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return res.status(404).json({ success: false, error: "User session records not found." });
      }

      const submissions = user.submittedAssignments || [];
      const newSubmission = {
        id: "sub_" + Math.random().toString(36).substr(2, 9),
        moduleId: submission.moduleId,
        moduleTitle: submission.moduleTitle,
        githubUrl: submission.githubUrl || "",
        notes: submission.notes || "",
        status: submission.status || "Pending",
        submittedAt: new Date().toISOString(),
        feedback: "Pending review by Code Alpha task assessment committee."
      };

      const updatedSubmissions = [newSubmission, ...submissions];

      if (typeof usersCol.updateOne === "function") {
        await usersCol.updateOne(
          { email: email.toLowerCase().trim() },
          { $set: { submittedAssignments: updatedSubmissions } }
        );
      } else {
        const docs = db.collection("users").docs || [];
        const uIdx = docs.findIndex(d => d.email === email.toLowerCase().trim());
        if (uIdx !== -1) {
          docs[uIdx].submittedAssignments = updatedSubmissions;
        }
      }

      res.json({ success: true, created: newSubmission });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ===========================================

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
