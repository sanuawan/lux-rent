import React, { useState } from "react";
import "./Auth.css";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { auth, db } from "../../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut
} from "firebase/auth";
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  
  // Fix for the 'from.startsWith is not a function' error
  const fromPath = location.state?.from?.pathname || "/";

  // Login / Signup
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError(""); // Clear previous errors
    
    try {
      if (isLogin) {
        // Login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Check if user is trying to access admin page
        if (fromPath.startsWith('/admin')) {
          // Get user role directly from Firestore
          const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
          const role = userDoc.exists() ? userDoc.data().role : 'user';
          
          if (role !== 'admin') {
            setAuthError("You don't have admin privileges. Access denied.");
            // Sign out the user since they're not admin
            await signOut(auth);
            return;
          }
          
          alert("Admin login successful!");
          navigate(fromPath, { replace: true });
        } else {
          alert("Login successful!");
          navigate(fromPath, { replace: true });
        }
      } else {
        // Signup
        if (password !== confirmPassword) {
          alert("Passwords do not match!");
          return;
        }

        // Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        // Set display name
        await updateProfile(userCredential.user, { displayName: username });

        // Add user to Firestore collection
        const userDocRef = doc(db, "users", userCredential.user.uid);
        await setDoc(userDocRef, {
          uid: userCredential.user.uid,
          displayName: username,
          email: email,
          createdAt: serverTimestamp(),
          role: 'user' // Default role for new users
        });

        alert("Registration successful!");
        navigate(fromPath, { replace: true });
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  // Forgot Password
  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first!");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset email sent! Please check your inbox.");
    } catch (err) {
      setAuthError(err.message);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        {/* Teal side */}
        <motion.div
          className={`teal-side ${isLogin ? "right-shape" : "left-shape"}`}
          initial={{ x: isLogin ? 300 : -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1>{isLogin ? "Welcome Back!" : "Join Us!"}</h1>
          <p>{isLogin ? "Login to continue" : "Register to get started"}</p>
          <button className="switch-btn" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Register" : "Login"}
          </button>
        </motion.div>

        {/* Form side */}
        <div className="form-side">
          <h2>{isLogin ? "Login" : "Register"}</h2>
          {authError && <div className="auth-error">{authError}</div>}
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <input
                className="form-input"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            )}
            <input
              className="form-input"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              className="form-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {!isLogin && (
              <input
                className="form-input"
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            )}

            {/* Forgot password link (only in login) */}
            {isLogin && (
              <div className="forgot-password">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleForgotPassword();
                  }}
                >
                  Forgot Password?
                </a>
              </div>
            )}

            <button type="submit" className="submit-btn">
              {isLogin ? "Login" : "Register"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Auth;