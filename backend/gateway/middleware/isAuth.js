
import redis from "../../shared/redis.js/redis.js";

export const isAuth = async (req, res, next) => {
    try {
        const sessionId = req.cookies?.session;

       
        if (!sessionId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        
        const session = await redis.get(`session:${sessionId}`);

        if (!session) {
            return res.status(401).json({
                message: "Session expired"
            });
        }

        // Attach user details to request
        req.user = JSON.parse(session);

        next();

    } catch (error) {
        console.error("Auth Middleware Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};
