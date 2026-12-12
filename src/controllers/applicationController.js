
import Application from "../models/Application.js";
import Job from "../models/Job.js";

// APPLY FOR A JOB
export const applyForJob = async (req, res) => {
    try {
        const { coverLetter } = req.body;
        const jobId = req.params.jobId;
        const applicantId = req.user._id;

        // Check whether the job exists
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Prevent users from applying to their own jobs
        if (job.employer.toString() === applicantId.toString()) {
            return res.status(400).json({
                message: "You cannot apply to your own job"
            });
        }

        // Check whether the user has already applied
        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: applicantId
        });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job"
            });
        }

        const application = await Application.create({
            job: jobId,
            applicant: applicantId,
            coverLetter
        });

        return res.status(201).json({
            message: "Application submitted successfully",
            application
        });
    } catch (error) {
        // Handle duplicate application errors
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already applied for this job"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

// VIEW MY APPLICATIONS
export const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.user._id
        })
            .populate("job")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// VIEW APPLICANTS FOR A JOB
export const getJobApplications = async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the employer who owns the job can view applicants
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to view these applications"
            });
        }

        const applications = await Application.find({
            job: req.params.jobId
        })
            .populate("applicant", "name email")
            .populate("job", "title company")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE APPLICATION STATUS
export const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Reviewed",
            "Shortlisted",
            "Rejected",
            "Accepted"
        ];

        // Validate status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status",
                allowedStatuses
            });
        }

        // Find application
        const application = await Application.findById(
            req.params.applicationId
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        // Find the job associated with the application
        const job = await Job.findById(application.job);

        if (!job) {
            return res.status(404).json({
                message: "Associated job not found"
            });
        }

        // Only the employer who owns the job can update its applications
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to update this application"
            });
        }

        // Update status
        application.status = status;
        await application.save();

        return res.status(200).json({
            message: "Application status updated successfully",
            application
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
