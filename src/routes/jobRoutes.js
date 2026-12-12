
import express from "express";

import {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob
} from "../controllers/jobController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// GET all jobs (public)
router.get("/", getAllJobs);

// GET a single job (public)
router.get("/:id", getJobById);

// CREATE a job (login required)
router.post("/", protect, createJob);

// UPDATE a job using PUT (login required; ownership checked in controller)
router.put("/:id", protect, updateJob);

// UPDATE a job using PATCH (login required; ownership checked in controller)
router.patch("/:id", protect, updateJob);

// DELETE a job (login required; ownership checked in controller)
router.delete("/:id", protect, deleteJob);

export default router;
