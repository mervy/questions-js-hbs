// src/models/Question.js
import { Schema, model } from 'mongoose';

const OptionSchema = new Schema(
    {
        letter: {
            type: String,
            enum: ['A', 'B', 'C', 'D', 'E'],
            required: true,
            uppercase: true,
        },
        text: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        _id: false,
    }
);

const QuestionSchema = new Schema(
    {
        question: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        options: {
            type: [OptionSchema],
            required: true,
            validate: {
                validator: function (arr) {
                    return arr.length === 5;
                },
                message: 'Deve haver exatamente 5 alternativas (A até E).',
            },
        },
        correctAnswer: {
            type: String,
            enum: ['A', 'B', 'C', 'D', 'E'],
            required: true,
            uppercase: true,
        },
        explanation: {
            type: String,
            required: true,
            trim: true,
        },
        category: {
            type: String,
            required: false,
            default: 'Geral',
            trim: true,
        },
        difficulty: {
            type: String,
            enum: ['Fácil', 'Médio', 'Difícil'],
            default: 'Médio',
        },
        tags: [
            {
                type: String,
                lowercase: true,
                trim: true,
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
        collection: 'questions',
    }
);

QuestionSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

export default model('Question', QuestionSchema);
