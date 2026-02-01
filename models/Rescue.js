const mongoose = require('mongoose');
const rescueSchema = new mongoose.Schema({
    animalType: { type: String, required: true }, // Dog, Cat, etc.
    location: { type: String, required: true },
    condition: { type: String, required: true }, // Injured, Sick, etc.
    status: { 
        type: String, 
        default: 'Reported', 
        enum: ['Reported', 'In-Progress', 'Rescued'] 
    },
    image: { type: String, required: true },
    reporter: { type: String, required: true },
    created: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Rescue', rescueSchema);