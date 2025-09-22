import mongoose from "mongoose";

// Assuming DeliveryPartner is imported correctly if needed elsewhere
// import { DeliveryPartner } from "./user";

const branchSchema = new mongoose.Schema({
    name: { type: String, required: true }, // 'require' → 'required'
    location: {
        latitude: { type: Number },
        longitude: { type: Number },
    },
    address: { type: String },
    deliveryPartners: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "DeliveryPartner", // Fixed typo: 'DeluveryPartner' → 'DeliveryPartner'
    }],
});

const Branch = mongoose.model("Branch", branchSchema);
export default Branch;
