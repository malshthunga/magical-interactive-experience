"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {doc, getDoc} from "firebase/firestore";
import"./indexpage.css";

import "./landing.css";

export default function IndexPage() {
    return(
    <div data-page ="landing">
        <nav className="nav-header">
            <div className="nav-logo">
                <img src="/assets/logo/logo.png"  alt="Mirror XR Logo" className="logo"/>
            </div>
            <ul className="nav-links" id="nav-links">
                <li>
                    <a href = "https://www.instagram.com/mirror.xr/" className="fa fa-instagram"></a>
                </li>
                <li>
                    <a href = "#" className="fa gallery">Gallery</a>
                    
                </li>
            </ul>
        </nav>

        <main className="app-shell">
            <div className="app-content">
                <section className="hero">
                    <div className="mira-wrapper">
                        <img src="/assets/background/Mirror-X-OBS-Mira.png"
                            alt="Mira-AI"
                            className="mira"/>

                        <img src="/assets/background/Mirror-XR-OBS-Chat.png"
                            alt="Chat Bubble"
                            className="chat-bubble"/>
                    </div>

                    {/* PIN SECTION */}
                    <div className="pin-section">
                        <img src="/assets/background/Mirror-XR-Show-Page-Box.png"
                            alt="Pin Box"
                            className="pin-box-bg"/>

                        <div className="show-id-wrapper">
                            <div className="show-id">
                                <input type="tel" inputMode="numeric" pattern="[0-9]*" maxLength="1" autoComplete="one-time-code"/>
                                <input type="tel" inputMode="numeric" pattern="[0-9]*" maxLength="1"/>
                                <input type="tel" inputMode="numeric" pattern="[0-9]*" maxLength="1"/>
                                <input type="tel" inputMode="numeric" pattern="[0-9]*" maxLength="1"/>
                            </div>
                        </div>
                    </div>
                    {/* TEXT BELOW */}
                    <img src="/assets/background/Mirror-XR-Show-Page-Text.png"
                        alt="Page Text"
                        className="page-text"/>
                </section>
            </div>
        </main>
    </div>
    );
}