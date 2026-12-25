import crypto from "node:crypto";

// Raw token kabhi DB mein save nahi hota, sirf uska hash
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export default hashToken;
