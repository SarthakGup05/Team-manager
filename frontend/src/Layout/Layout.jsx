import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";


const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 p-0">
        <Outlet />
      </main>
      {/* <Footer /> */}
    </div>
  );
};

export default Layout;