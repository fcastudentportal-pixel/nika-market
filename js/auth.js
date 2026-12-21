
"use strict";

// NIKA MARKET AUTHENTICATION

const authForm = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const registerFields = document.getElementById("registerFields");
const submitBtn = document.getElementById("submitBtn");
const messageBox = document.getElementById("message");
const authPanel = document.getElementById("authPanel");
const accountPanel = document.getElementById("accountPanel");

let authMode = "login";

function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = type;
}

function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "";
}

function setMode(mode) {
    authMode = mode;
    clearMessage();

    const registering = mode === "register";

    registerFields.style.display = registering ? "block" : "none";

    loginTab.classList.toggle("active", !registering);
    registerTab.classList.toggle("active", registering);

    submitBtn.textContent = registering ? "Create Account" : "Login";
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const fullName = document.getElementById("fullName").value.trim();

    if (authMode === "register" && !fullName) {
        showMessage("Please enter your full name.", "error");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {
        if (authMode === "register") {

            const { data, error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName
                    },
                    emailRedirectTo: new URL("account.html", window.location.href).href
                }
            });

            if (error) throw error;

            if (data.session) {
                showMessage("Account created successfully!");
                await displayAccount(data.user);
            } else {
                showMessage(
                    "Registration received. Check your email for the confirmation link."
                );
            }

        } else {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            showMessage("Login successful!");
            await displayAccount(data.user);
        }

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent =
            authMode === "register" ? "Create Account" : "Login";
    }
});

async function displayAccount(user) {
    if (!user) return;

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

    if (error) {
        showMessage(
            "Your account exists, but your profile could not be loaded. " +
            error.message,
            "error"
        );
        return;
    }

    authPanel.style.display = "none";
    accountPanel.style.display = "block";

    document.getElementById("welcomeName").textContent =
        "Welcome, " + (profile.full_name || "Customer");

    document.getElementById("accountEmail").textContent = user.email;

    if (profile.role === "admin") {
        const adminLink = document.createElement("a");
        adminLink.href = "admin/index.html";
        adminLink.textContent = "Open Admin Dashboard";
        adminLink.className = "back-link";
        accountPanel.appendChild(adminLink);
    }
}

// Password recovery
document.getElementById("forgotPassword")
    .addEventListener("click", async () => {

        const email = document.getElementById("email").value.trim();

        if (!email) {
            showMessage("Enter your email address first.", "error");
            return;
        }

        try {
            const { error } = await supabaseClient.auth
                .resetPasswordForEmail(email, {
                    redirectTo: new URL("account.html", window.location.href).href
                });

            if (error) throw error;

            showMessage("Password recovery instructions have been sent if the account exists.");

        } catch (error) {
            showMessage(error.message, "error");
        }
    });

// Logout
document.getElementById("logoutBtn")
    .addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showMessage(error.message, "error");
            return;
        }

        window.location.reload();
    });

// Restore existing session
(async function initializeAuth() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error) {
        console.error("Authentication check:", error.message);
        return;
    }

    if (data.user) {
        await displayAccount(data.user);
    }
})();
