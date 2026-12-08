
const workUpdateModel = require("../models/workUpdateModel");
const fs = require("fs");

// Fixed 9-hour reporting schedule: 10 AM to 7 PM
const HOURLY_SLOTS = Array.from({ length: 9 }, (_, index) => {
  const startHour = 10 + index;

  return {
    startTime: `${String(startHour).padStart(2, "0")}:00:00`,
    endTime: `${String(startHour + 1).padStart(2, "0")}:00:00`
  };
});

// ==========================================
// HELPER: REMOVE UPLOADED FILES ON FAILURE
// ==========================================

const removeUploadedFiles = (files) => {
  if (!files) return;

  Object.values(files).flat().forEach((file) => {
    fs.unlink(file.path, (error) => {
      if (error) {
        console.error("Screenshot cleanup error:", error.message);
      }
    });
  });
};

// ==========================================
// 1. CREATE EMPLOYEE WORK UPDATE
// ==========================================

    const createEmployeeWorkUpdate = async (req, res, next) => {
  console.log("BODY:", req.body);
  console.log("FILES:", req.files);
  try {
    const employeeId = req.user.id;

    const { reportDate, entries: entriesJson } = req.body;

    // Validate date
    if (
      !reportDate ||
      !/^\d{4}-\d{2}-\d{2}$/.test(reportDate) ||
      Number.isNaN(Date.parse(`${reportDate}T00:00:00`))
    ) {
      removeUploadedFiles(req.files);

      return res.status(400).json({
        success: false,
        message: "A valid report date is required."
      });
    }

    // Parse hourly entries
    let entries;

    try {
      entries = JSON.parse(entriesJson);
    } catch {
      removeUploadedFiles(req.files);

      return res.status(400).json({
        success: false,
        message: "Invalid hourly work entries."
      });
    }

    // Require exactly nine entries
    if (!Array.isArray(entries) || entries.length !== 9) {
      removeUploadedFiles(req.files);

      return res.status(400).json({
        success: false,
        message: "Exactly nine hourly entries are required."
      });
    }

    // Validate every hourly description and fixed time slot
    const validatedEntries = [];

    for (let index = 0; index < HOURLY_SLOTS.length; index++) {
      const entry = entries[index];
      const slot = HOURLY_SLOTS[index];

      if (
        !entry ||
        typeof entry.description !== "string" ||
        !entry.description.trim()
      ) {
        removeUploadedFiles(req.files);

        return res.status(400).json({
          success: false,
          message: `Description is required for hour ${index + 1}.`
        });
      }

      // The server controls the reporting time slots
      const screenshotFile =
        req.files?.[`screenshot_${index}`]?.[0];

      validatedEntries.push({
        startTime: slot.startTime,
        endTime: slot.endTime,
        description: entry.description.trim(),
        screenshot: screenshotFile
          ? `/uploads/work-updates/${screenshotFile.filename}`
          : null
      });
    }

    // Save report and all nine entries
    const report = await workUpdateModel.createWorkUpdate(
      employeeId,
      reportDate,
      validatedEntries
    );

    return res.status(201).json({
      success: true,
      message: "Daily work updates submitted successfully.",
      data: report
    });

  } catch (error) {
    removeUploadedFiles(req.files);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "You have already submitted work updates for this date."
      });
    }

    next(error);
  }
};




// ==========================================
// 2. GET LOGGED-IN EMPLOYEE WORK UPDATES
// ==========================================

const getEmployeeWorkUpdates = async (req, res, next) => {
  try {
    const employeeId = req.user.id;

    const reports =
      await workUpdateModel.getEmployeeWorkUpdates(employeeId);

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// 3. GET ALL WORK UPDATES (ADMIN)
// ==========================================

const getAllWorkUpdates = async (req, res, next) => {
  try {
    const { employeeId, fromDate, toDate } = req.query;

    const isValidDate = (value) =>
      !value ||
      (
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(`${value}T00:00:00`))
      );

    if (!isValidDate(fromDate) || !isValidDate(toDate)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date filter."
      });
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({
        success: false,
        message: "From date cannot be after to date."
      });
    }

    const reports = await workUpdateModel.getAllWorkUpdates({
      employeeId,
      fromDate,
      toDate
    });

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  createEmployeeWorkUpdate,
  getEmployeeWorkUpdates,
  getAllWorkUpdates
};
