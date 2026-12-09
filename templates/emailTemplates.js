
const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
};

// Reusable NIVSEE email layout
const emailLayout = ({ title, preheader, content }) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${escapeHtml(title)}</title>
    </head>

    <body style="
        margin: 0;
        padding: 30px 12px;
        background-color: #071426;
        font-family: Arial, Helvetica, sans-serif;
        color: #ffffff;
    ">

        <div style="
            display: none;
            max-height: 0;
            overflow: hidden;
            opacity: 0;
        ">
            ${escapeHtml(preheader)}
        </div>

        <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
        >
            <tr>
                <td align="center">

                    <table
                        role="presentation"
                        width="100%"
                        cellspacing="0"
                        cellpadding="0"
                        border="0"
                        style="
                            max-width: 600px;
                            background-color: #10243d;
                            border: 1px solid #203b56;
                            border-radius: 14px;
                            overflow: hidden;
                        "
                    >

                        <!-- Header -->
                        <tr>
                            <td style="
                                padding: 28px 24px;
                                text-align: center;
                                background-color: #0b1b30;
                                border-bottom: 2px solid #22d3ee;
                            ">
                                <h1 style="
                                    margin: 0;
                                    color: #22d3ee;
                                    font-size: 28px;
                                    letter-spacing: 2px;
                                ">
                                    NIVSEE
                                </h1>

                                <p style="
                                    margin: 8px 0 0;
                                    color: #a5b9ca;
                                    font-size: 12px;
                                    letter-spacing: 2px;
                                ">
                                    TECHNOLOGY PRIVATE LIMITED
                                </p>
                            </td>
                        </tr>

                        <!-- Content -->
                        <tr>
                            <td style="padding: 32px 26px;">
                                ${content}
                            </td>
                        </tr>

                        <!-- Footer -->
                        <tr>
                            <td style="
                                padding: 22px;
                                text-align: center;
                                background-color: #0b1b30;
                                border-top: 1px solid #203b56;
                            ">
                                <p style="
                                    margin: 0;
                                    color: #a5b9ca;
                                    font-size: 12px;
                                ">
                                    This is an automated notification
                                    from NIVSEE CRM.
                                </p>

                                <p style="
                                    margin: 8px 0 0;
                                    color: #647b91;
                                    font-size: 11px;
                                ">
                                    © ${new Date().getFullYear()}
                                    NIVSEE Technology Private Limited
                                </p>
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
};


// Employee password updated email
const passwordUpdatedTemplate = ({
    employeeName,
    changedAt
}) => {

    const safeName = escapeHtml(employeeName);
    const safeChangedAt = escapeHtml(changedAt);

    const content = `
        <h2 style="
            margin: 0 0 18px;
            color: #22d3ee;
            font-size: 23px;
        ">
            Password Updated Successfully
        </h2>

        <p style="
            color: #e2e8f0;
            font-size: 15px;
            line-height: 1.7;
        ">
            Hello <strong>${safeName}</strong>,
        </p>

        <p style="
            color: #cbd5e1;
            font-size: 14px;
            line-height: 1.8;
        ">
            Your NIVSEE CRM account password has been
            successfully updated.
        </p>

        <div style="
            margin: 24px 0;
            padding: 18px;
            background-color: #0b1b30;
            border: 1px solid #22d3ee;
            border-radius: 10px;
        ">
            <p style="
                margin: 0 0 10px;
                color: #94a3b8;
                font-size: 12px;
            ">
                PASSWORD UPDATE DETAILS
            </p>

            <p style="
                margin: 0;
                color: #ffffff;
                font-size: 14px;
            ">
                <strong>Status:</strong>
                <span style="color: #34d399;">
                    Successfully Updated
                </span>
            </p>

            <p style="
                margin: 10px 0 0;
                color: #ffffff;
                font-size: 14px;
            ">
                <strong>Date & Time:</strong>
                ${safeChangedAt}
            </p>
        </div>

        <p style="
            color: #cbd5e1;
            font-size: 14px;
            line-height: 1.8;
        ">
            If you did not make this change, contact your
            system administrator promptly.
        </p>

        <p style="
            margin-top: 28px;
            color: #e2e8f0;
            font-size: 14px;
            line-height: 1.7;
        ">
            Regards,<br />
            <strong style="color: #22d3ee;">
                NIVSEE CRM Team
            </strong>
        </p>
    `;

    return emailLayout({
        title: "NIVSEE CRM - Password Updated",
        preheader: "Your account password was updated successfully.",
        content
    });
};


const taskAssignedTemplate = ({
    employeeName,
    taskName,
    projectName,
    description,
    deadline,
    estimatedHours,
    assignedByName
}) => {
    const safeName = escapeHtml(employeeName || "Employee");
    const safeTask = escapeHtml(taskName || "New Task");
    const safeProject = escapeHtml(projectName || "N/A");
    const safeDescription = escapeHtml(description || "No additional description provided.");
    const safeDeadline = escapeHtml(deadline || "Not specified");
    const safeHours = escapeHtml(
        estimatedHours != null ? `${estimatedHours} hours` : "Not specified"
    );
    const safeAssignedBy = escapeHtml(assignedByName || "NIVSEE Admin");

    return emailLayout({
        title: "New Task Assigned",
        preheader: `A new task has been assigned to ${safeName}.`,
        content: `
            <h2 style="color:#10243A; margin-bottom:12px;">
                Hello ${safeName},
            </h2>

            <p style="color:#526477; line-height:1.7;">
                A new task has been assigned to you in NIVSEE CRM.
                Please review the task details below.
            </p>

            <div style="
                background:#F1FAFC;
                border:1px solid #BCEEF3;
                border-radius:12px;
                padding:20px;
                margin:22px 0;
            ">
                <p style="margin:0 0 8px;color:#64748B;font-size:12px;">
                    TASK NAME
                </p>

                <h3 style="color:#087F91;margin:0 0 18px;">
                    ${safeTask}
                </h3>

                <p style="margin:0 0 8px;color:#64748B;font-size:12px;">
                    PROJECT
                </p>

                <p style="color:#10243A;margin:0 0 18px;font-weight:600;">
                    ${safeProject}
                </p>

                <p style="margin:0 0 8px;color:#64748B;font-size:12px;">
                    DESCRIPTION
                </p>

                <p style="color:#334155;line-height:1.6;margin:0 0 18px;">
                    ${safeDescription}
                </p>

                <p style="margin:0 0 8px;color:#64748B;font-size:12px;">
                    DEADLINE
                </p>

                <p style="color:#10243A;margin:0 0 18px;font-weight:600;">
                    ${safeDeadline}
                </p>

                <p style="margin:0 0 8px;color:#64748B;font-size:12px;">
                    ESTIMATED HOURS
                </p>

                <p style="color:#10243A;margin:0;font-weight:600;">
                    ${safeHours}
                </p>
            </div>

            <p style="color:#526477;line-height:1.7;">
                <strong>Assigned by:</strong> ${safeAssignedBy}
            </p>

            <p style="color:#526477;line-height:1.7;">
                Please log in to your NIVSEE employee portal to view
                the task and begin working on it.
            </p>

            <p style="color:#087F91;font-weight:600;margin-top:24px;">
                Best wishes,<br />
                NIVSEE CRM Team
            </p>
        `
    });
};

// Employee welcome email
const employeeWelcomeTemplate = ({
    employeeName,
    employeeEmail,
    employeeId,
    department,
    designation
}) => {
    const safeName = escapeHtml(employeeName || "Employee");
    const safeEmail = escapeHtml(employeeEmail || "");
    const safeEmployeeId = escapeHtml(employeeId || "");
    const safeDepartment = escapeHtml(department || "N/A");
    const safeDesignation = escapeHtml(designation || "N/A");

    const content = `
        <h2 style="
            color: #22d3ee;
            margin: 0 0 18px;
            font-size: 23px;
        ">
            Welcome to NIVSEE!
        </h2>

        <p style="color:#e2e8f0;line-height:1.7;">
            Hello <strong>${safeName}</strong>,
        </p>

        <p style="color:#cbd5e1;line-height:1.8;">
            Welcome to NIVSEE Technology Private Limited!
            Your employee account has been successfully created.
            We are happy to have you as part of our team.
        </p>

        <div style="
            background:#0b1b30;
            border:1px solid #22d3ee;
            border-radius:10px;
            padding:20px;
            margin:24px 0;
        ">
            <h3 style="color:#22d3ee;margin:0 0 18px;">
                Employee Account Details
            </h3>

            <p style="color:#e2e8f0;line-height:1.8;">
                <strong>Employee ID:</strong> ${safeEmployeeId}<br/>
                <strong>Name:</strong> ${safeName}<br/>
                <strong>Email:</strong> ${safeEmail}<br/>
                <strong>Department:</strong> ${safeDepartment}<br/>
                <strong>Designation:</strong> ${safeDesignation}
            </p>
        </div>

        <p style="color:#cbd5e1;line-height:1.8;">
            You can now access your NIVSEE Employee Dashboard
            using your registered email address and the password
            provided to you through the approved account setup process.
        </p>

        <p style="color:#cbd5e1;line-height:1.8;">
            Please contact your administrator if you need assistance
            accessing your account.
        </p>

        <p style="color:#e2e8f0;line-height:1.7;margin-top:28px;">
            Best wishes,<br/>
            <strong style="color:#22d3ee;">
                NIVSEE CRM Team
            </strong>
        </p>
    `;

    return emailLayout({
        title: "Welcome to NIVSEE Technology",
        preheader: `Welcome ${employeeName || "to NIVSEE"}! Your employee account is ready.`,
        content
    });
};

module.exports = {
    emailLayout,
    passwordUpdatedTemplate,
    taskAssignedTemplate,
    employeeWelcomeTemplate
};