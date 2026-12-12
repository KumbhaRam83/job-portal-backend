
import Job from "../models/Job.js";

// CREATE A NEW JOB
export const createJob = async (req, res) => {
    try {
        const {
            title,
            company,
            description,
            location,
            salary,
            skills,
            jobType
        } = req.body;

        const job = await Job.create({
            title,
            company,
            description,
            location,
            salary,
            skills,
            jobType,
            employer: req.user._id
        });

        res.status(201).json({
            message: "Job created successfully",
            job
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL JOBS
export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate("employer", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: jobs.length,
            jobs
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET A SINGLE JOB BY ID
export const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate("employer", "name email");

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({ job });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE A JOB
export const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the job owner can update it
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to update this job"
            });
        }

        const fields = [
            "title",
            "company",
            "description",
            "location",
            "salary",
            "skills",
            "jobType"
        ];

        fields.forEach((field) => {
            if (req.body[field] !== undefined) {
                job[field] = req.body[field];
            }
        });

        await job.save();

        res.status(200).json({
            message: "Job updated successfully",
            job
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE A JOB
export const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the job owner can delete it
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to delete this job"
            });
        }

        await Job.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Job deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};