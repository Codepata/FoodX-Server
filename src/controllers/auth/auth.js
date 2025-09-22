import { Customer,DeliveryPartner } from "../../models/user.js";
import jwt from "jsonwebtoken";

const generateToken = (user) => {
    const accessToken = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "1d" }
    );
    const refreshToken = jwt.sign(
        { userId: user._id, role: user.role },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" }
    );
    return { accessToken, refreshToken };
};

export const loginCustomer = async (req, reply) => {
    try {
        const { phone } = req.body;

        let customer = await Customer.findOne({ phone });
        if (!customer) {
            customer = new Customer({
                phone,
                role: "customer",
                isActivated: true
            });
            await customer.save();
        }

        const { accessToken, refreshToken } = generateToken(customer);
        return reply.send({
            message: "Login successful",
            accessToken,
            refreshToken,
            customer
        });
    } catch (error) {
        return reply.status(500).send({ message: "An error occurred", error });
    }
};

export const loginDeliveryPartner = async (req, reply) => {
    try {
        const { phone, password } = req.body;

        let deliveryPartner = await DeliveryPartner.findOne({ phone });
        if (!deliveryPartner) {
            return reply.status(404).send({ message: "Delivery Partner not found" });
        }

        const isMatch = password === deliveryPartner.password;
        if (!isMatch) {
            return reply.status(401).send({ message: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = generateToken(deliveryPartner);
        return reply.send({
            message: "Login successful",
            accessToken,
            refreshToken,
            deliveryPartner
        });

    } catch (error) {
        return reply.status(500).send({ message: "An error occurred", error });
    }
};


export const refreshToken = async (req, reply) => {
    if(!refreshToken){
        return reply.status(401).send({message:"Refresh Token is required"});
    }
    try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        let user;
        if (decoded.role === "customer") {
            user = await Customer.findById(decoded.userId);
        } else if (decoded.role === "deliveryPartner") {
            user = await DeliveryPartner.findById(decoded.userId);
        }else{
            return reply.status(403).send({message:"Invalid role"});
        }
        if (!user) {
            return reply.status(404).send({ message: "User not found" });
        }
        const {accessToken,refreshToken:newRefreshToken} = generateToken(user);
        return reply.send({
            accessToken,
            refreshToken:newRefreshToken
        });
    
    } catch (error) {
        return reply.status(500).send({ message: "An error occurred", error });
    }};


export const fetchUser = async (req, reply) => {
    try {
        const {userId,role}= req.user;
        let user;
        if (role === "customer") {
            user = await Customer.findById(userId);
        } else if (role === "deliveryPartner") {
            user = await DeliveryPartner.findById(userId);
        } else {
            return reply.status(403).send({ message: "Invalid role" });
        }
        if(!user){
            return reply.status(404).send({message:"User not found"});
        }
        return reply.send({
            message: "User fetched successfully",
            user,
        });
    
    } catch (error) {
        return reply.status(500).send({ message: "An error occurred", error });
    }}

