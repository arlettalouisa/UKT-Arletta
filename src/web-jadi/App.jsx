import { Routes, Route, Navigate } from "react-router-dom"
import React, { useState } from "react";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Login from "./components/Login";
import Dashboard from "./components/dashboard";

function App(){
    const [isLogin, setIsLogin] = useState(false);

    return(
        <div className="container">
            <Header />

            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Default route */}
                <Route path="*" element={<Navigate to="/login" />} />
    
            </Routes>

            <Footer />
        </div>
    );
}