
import express from "express";

import {
    applyForJob,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus
} from "../controllers/applicationController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply for a job
router.post("/:jobId", protect, applyForJob);

// View my applications
router.get("/my", protect, getMyApplications);

// View applicants for a job
router.get("/job/:jobId", protect, getJobApplications);

// Update application status (employer only; ownership checked in controller)
router.patch("/:applicationId/status", protect, updateApplicationStatus);

export default router;
