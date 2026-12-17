import Job from "../models/Job.js";

// CREATE A NEW JOB
export const createJob = async (req, res, next) => {
    try {

        // Only employers can create jobs
        if (req.user.role !== "employer") {
            return res.status(403).json({
                message: "Only employers can create jobs"
            });
        }

        const {
            title,
            company,
            description,
            location,
            salary,
            skills,
            jobType
        } = req.body || {};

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
        next(error);
    }
};


// GET ALL ACTIVE JOBS
export const getAllJobs = async (req, res, next) => {
    try {

        // Exclude deleted jobs
        const jobs = await Job.find({
            isDeleted: { $ne: true }
        })
            .populate("employer", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: jobs.length,
            jobs
        });

    } catch (error) {
        next(error);
    }
};


// GET A SINGLE JOB BY ID
export const getJobById = async (req, res, next) => {
    try {

        // Find only active jobs
        const job = await Job.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true }
        })
            .populate("employer", "name email");

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            job
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE A JOB
export const updateJob = async (req, res, next) => {
    try {

        // Find only active jobs
        const job = await Job.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true }
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the employer who owns the job can update it
        if (
            req.user.role !== "employer" ||
            job.employer.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Not allowed to update this job"
            });
        }

        // Allowed fields for updating
        const fields = [
            "title",
            "company",
            "description",
            "location",
            "salary",
            "skills",
            "jobType"
        ];

        const updates = {};

        fields.forEach((field) => {
            if (req.body?.[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        // Prevent empty updates
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        const updatedJob = await Job.findOneAndUpdate(
            {
                _id: req.params.id,
                employer: req.user._id,
                isDeleted: { $ne: true }
            },
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedJob) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            message: "Job updated successfully",
            job: updatedJob
        });

    } catch (error) {
        next(error);
    }
};


// SOFT DELETE A JOB
export const deleteJob = async (req, res, next) => {
    try {

        // Find only active jobs
        const job = await Job.findOne({
            _id: req.params.id,
            isDeleted: { $ne: true }
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the employer who owns the job can delete it
        if (
            req.user.role !== "employer" ||
            job.employer.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Not allowed to delete this job"
            });
        }

        // Soft delete instead of permanent deletion
        job.isDeleted = true;

        await job.save();

        res.status(200).json({
            message: "Job deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};