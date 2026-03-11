import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ProductCard from "./ProductCard";

function Dashboard() {
    const navigate = useNavigate();

    useEffect(() =>{
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
        }
    }, []); 
}