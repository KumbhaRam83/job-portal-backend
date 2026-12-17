import Application from "../models/Application.js";
import Job from "../models/Job.js";


// APPLY FOR A JOB
export const applyForJob = async (req, res, next) => {
    try {

        // Only jobseekers can apply for jobs
        if (req.user.role !== "jobseeker") {
            return res.status(403).json({
                message: "Only jobseekers can apply for jobs"
            });
        }

        const { coverLetter } = req.body || {};
        const jobId = req.params.jobId;
        const applicantId = req.user._id;

        // Find only active jobs
        const job = await Job.findOne({
            _id: jobId,
            isDeleted: { $ne: true }
        });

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

        // Create a new application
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

        next(error);
    }
};


// VIEW MY APPLICATIONS
export const getMyApplications = async (req, res, next) => {
    try {

        // Preserve application history, including deleted jobs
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
        next(error);
    }
};


// VIEW APPLICANTS FOR A JOB
export const getJobApplications = async (req, res, next) => {
    try {

        // Only employers can view applicants
        if (req.user.role !== "employer") {
            return res.status(403).json({
                message: "Only employers can view applicants"
            });
        }

        // Find the job, including soft-deleted jobs
        const job = await Job.findById(req.params.jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the job owner can view applicants
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to view these applications"
            });
        }

        // Fetch applications with applicant and job details
        const applications = await Application.find({
            job: req.params.jobId
        })
            .populate("applicant", "name email")
            .populate("job", "title company isDeleted")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE APPLICATION STATUS
export const updateApplicationStatus = async (req, res, next) => {
    try {

        // Only employers can update application status
        if (req.user.role !== "employer") {
            return res.status(403).json({
                message: "Not allowed to update this application"
            });
        }

        const { status } = req.body || {};

        const allowedStatuses = [
            "Pending",
            "Reviewed",
            "Shortlisted",
            "Rejected",
            "Accepted"
        ];

        // Validate application status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status",
                allowedStatuses
            });
        }

        // Find the application
        const application = await Application.findById(
            req.params.applicationId
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        // Find the associated job
        const job = await Job.findById(application.job);

        if (!job) {
            return res.status(404).json({
                message: "Associated job not found"
            });
        }

        // Only the job owner can update applications
        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Not allowed to update this application"
            });
        }

        // Prevent status updates for deleted jobs
        if (job.isDeleted === true) {
            return res.status(400).json({
                message: "Cannot update applications for a deleted job"
            });
        }

        // Update application status
        application.status = status;

        await application.save();

        return res.status(200).json({
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        next(error);
    }
};