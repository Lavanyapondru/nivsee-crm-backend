
const workUpdateModel = require("../models/workUpdateModel");
const fs = require("fs");

// Fixed 9-hour reporting schedule: 10 AM to 7 PM
const HOURLY_SLOTS = [
  ...Array.from({ length: 9 }, (_, index) => {
    const startHour = 10 + index;

    return {
      startTime: `${String(startHour).padStart(2, "0")}:00:00`,
      endTime: `${String(startHour + 1).padStart(2, "0")}:00:00`,
      optional: false,
    };
  }),
  {
    startTime: "19:00:00",
    endTime: "20:00:00",
    optional: true,
  },
];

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
  try {
    const employeeId = req.user.id;
    const { reportDate } = req.body;

    if (
      !reportDate ||
      !/^\d{4}-\d{2}-\d{2}$/.test(reportDate) ||
      Number.isNaN(Date.parse(`${reportDate}T00:00:00`))
    ) {
      removeUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: "A valid report date is required.",
      });
    }

    // Read and parse hourly entries
    const rawEntries = req.body.entries;
    const entriesJson = Array.isArray(rawEntries)
      ? rawEntries[0]
      : rawEntries;

    let entries;

    try {
      entries = JSON.parse(entriesJson);
    } catch (error) {
      removeUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: "Invalid hourly work entries.",
      });
    }

    // Accept 9 required entries or 9 required + 1 optional.
    if (
      !Array.isArray(entries) ||
      (entries.length !== 9 && entries.length !== 10)
    ) {
      removeUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message:
          "Nine required hourly entries are needed. The tenth entry is optional.",
      });
    }

    const validatedEntries = [];

    for (let index = 0; index < entries.length; index++) {
      const entry = entries[index];
      const slot = HOURLY_SLOTS[index];

      const description = entry?.description?.trim() || "";

      const screenshotFile =
        req.files?.[`screenshot_${index}`]?.[0];

      // Skip 7 PM - 8 PM when completely empty
      if (
        slot.optional &&
        !description &&
        !screenshotFile
      ) {
        continue;
      }

      // Description is required for every filled slot
      if (!description) {
        removeUploadedFiles(req.files);
        return res.status(400).json({
          success: false,
          message: `Description is required for ${slot.startTime.slice(0, 5)}.`,
        });
      }

      validatedEntries.push({
        startTime: slot.startTime,
        endTime: slot.endTime,
        description,
        screenshot: screenshotFile
          ? `/uploads/work-updates/${screenshotFile.filename}`
          : null,
      });
    }

    // Save work update
    const report = await workUpdateModel.createWorkUpdate(
      employeeId,
      reportDate,
      validatedEntries
    );

    return res.status(201).json({
      success: true,
      message: "Daily work updates submitted successfully.",
      data: report,
    });

  } catch (error) {
    removeUploadedFiles(req.files);

    if (error.code === "ATTENDANCE_NOT_ACTIVE") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "You have already submitted work updates for this date.",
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
