import express from "express";
import passport from "passport";
// import { googleLogin, googleDriveLogin } from "../controllers/authController.js";

const router = express.Router();

/* ==== CÁCH 1: PassportJS ==== */
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/google/callback",
    passport.authenticate("google", { failureRedirect: "/error" }),
    (req, res) => {
        console.log("User authenticated:", req.user);
        res.render("index", { user: req.user.profile })
    }
);

// Xin quyền Drive
router.get("/google-drive", passport.authenticate("google", {
    scope: ["profile", "email", "https://www.googleapis.com/auth/drive.readonly"]
}));

router.get("/google-drive/callback",
    passport.authenticate("google", { failureRedirect: "/error" }),
    (req, res) => res.render("profile", { user: req.user.profile })
);

// /* ==== CÁCH 2: Google Identity Services ==== */
// router.post("/gis", googleLogin);            // FE gửi ID Token
// router.post("/gis-drive", googleDriveLogin); // FE gửi code để exchange access_token
import { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Chỉ login bằng ID Token
export async function googleLogin(req, res) {
    try {
        const { credential } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        console.log("User authenticated:", payload);
        res.render("inex", { user: payload });
    } catch (err) {
        res.status(401).render("error", { message: "Token không hợp lệ" });
    }
}

// Login + xin quyền Drive (exchange code)
export async function googleDriveLogin(req, res) {
    try {
        const { code } = req.body;

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            "http://localhost:3000/auth/google-drive/callback"
        );

        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        const drive = google.drive({ version: "v3", auth: oauth2Client });
        const files = await drive.files.list({ pageSize: 5 });

        res.json({ files: files.data.files });
    } catch (err) {
        res.status(401).render("error", { message: "Drive exchange thất bại" });
    }
}

router.post("/gis", googleLogin);            // FE gửi ID Token
// router.post("/gis-drive", googleDriveLogin); // FE gửi code để exchange access_token
export default router;
