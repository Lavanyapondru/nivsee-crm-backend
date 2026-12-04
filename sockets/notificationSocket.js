
const jwt = require("jsonwebtoken");

const initializeNotificationSocket = (io) => {

  // Authenticate every Socket.IO connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Only authenticated employees can connect
      if (
        decoded.role !== "employee" ||
        !decoded.id ||
        !decoded.employeeCode
      ) {
        return next(new Error("Employee access only"));
      }

      socket.employee = {
        id: decoded.id,
        employeeCode: decoded.employeeCode,
        role: decoded.role
      };

      next();

    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {

    // Private room for each employee
    const employeeRoom = `employee:${socket.employee.employeeCode}`;

    socket.join(employeeRoom);

    console.log(
      `Employee ${socket.employee.employeeCode} connected to notifications`
    );

    socket.on("disconnect", () => {
      console.log(
        `Employee ${socket.employee.employeeCode} disconnected`
      );
    });

  });

  return io;
};

module.exports = initializeNotificationSocket;
