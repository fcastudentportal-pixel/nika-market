
"use strict";

/* =========================================
   NIKA MARKET — ADMIN AUTHENTICATION
========================================= */

const authForm = document.getElementById("authForm");
const submitBtn = document.getElementById("submitBtn");
const messageBox = document.getElementById("message");
const authPanel = document.getElementById("authPanel");
const accountPanel = document.getElementById("accountPanel");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const ADMIN_EMAIL = "mejaalex33@gmail.com";
const DASHBOARD_URL = "admin/index.html";

function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = type;
}

function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "";
}

/* =========================================
   VERIFY ADMINISTRATOR
========================================= */

async function verifyAdministrator(user) {

    if (!user) {
        return false;
    }

    if (
        !user.email ||
        user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
    ) {
        await supabaseClient.auth.signOut();

        showMessage(
            "Access denied. This account is not authorised.",
            "error"
        );

        return false;
    }

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

    if (error || !profile || profile.role !== "admin") {

        await supabaseClient.auth.signOut();

        showMessage(
            "Administrator verification failed. Access denied.",
            "error"
        );

        return false;
    }

    return profile;
}

/* =========================================
   DISPLAY ADMIN PANEL
========================================= */

async function displayAccount(user) {

    const profile = await verifyAdministrator(user);

    if (!profile) {
        return;
    }

    authPanel.style.display = "none";
    accountPanel.style.display = "block";

    document.getElementById("welcomeName").textContent =
        "Welcome, " + (profile.full_name || "Administrator");

    document.getElementById("accountEmail").textContent =
        user.email;
}

/* =========================================
   ADMIN LOGIN
========================================= */

authForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitBtn.disabled = true;
    submitBtn.textContent = "Verifying...";

    clearMessage();

    try {

        if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
            throw new Error(
                "Access denied. This email is not authorised."
            );
        }

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        const profile = await verifyAdministrator(data.user);

        if (!profile) return;

        showMessage("Administrator verified successfully.");

        await displayAccount(data.user);

    } catch (error) {

        showMessage(error.message, "error");

    } finally {

        submitBtn.disabled = false;
        submitBtn.textContent = "Secure Login";
    }
});

/* =========================================
   OPEN ADMIN DASHBOARD
========================================= */

document.getElementById("dashboardBtn")
    .addEventListener("click", async function() {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {
            showMessage("Please log in again.", "error");
            return;
        }

        const profile = await verifyAdministrator(data.user);

        if (!profile) return;

        window.location.href = DASHBOARD_URL;
    });

/* =========================================
   PASSWORD RECOVERY
========================================= */

document.getElementById("forgotPassword")
    .addEventListener("click", async function() {

        const email = emailInput.value.trim();

        if (!email) {
            showMessage(
                "Enter your administrator email address first.",
                "error"
            );
            return;
        }

        if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
            showMessage(
                "This email is not authorised.",
                "error"
            );
            return;
        }

        try {

            const { error } = await supabaseClient.auth
                .resetPasswordForEmail(email, {
                    redirectTo: new URL(
                        "account.html",
                        window.location.href
                    ).href
                });

            if (error) throw error;

            showMessage(
                "If the account exists, password recovery instructions have been sent."
            );

        } catch (error) {

            showMessage(error.message, "error");
        }
    });

/* =========================================
   LOGOUT
========================================= */

document.getElementById("logoutBtn")
    .addEventListener("click", async function() {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showMessage(error.message, "error");
            return;
        }

        window.location.reload();
    });

/* =========================================
   RESTORE ADMIN SESSION
========================================= */

(async function initializeAuth() {

    try {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) return;

        await displayAccount(data.user);

    } catch (error) {

        console.error(
            "Administrator authentication:",
            error.message
        );
    }

})();
