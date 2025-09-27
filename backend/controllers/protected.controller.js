export const protectedController = (req, res) => {
    res.status(200).json({ success: true, message: "access granted!" });
}

export const dashboardController = (req, res) => {
    res.status(200).json({ success: true, message: "welcome to dashboard!", user: req.user });
}