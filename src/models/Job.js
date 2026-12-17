
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        company: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        salary: {
            type: Number,
            required: true
        },

        skills: {
            type: [String],
            default: []
        },

        jobType: {
            type: String,
            enum: ["Full-time", "Part-time", "Internship", "Contract"],
            default: "Full-time"
        },

        employer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

isDeleted: {
    type: Boolean,
    default: false
       }

    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;