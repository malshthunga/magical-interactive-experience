"use client"; 

import Image from "next/image"; //images
import { useState } from "react"; //replace dom manipulation with STATE. react automatically updates UI when state changes
import "./userid.css";
export default function AvatarPage() {

    const [selectedAvatar, setSelectedAvatar] = useState(null);
    const [ username, setUsername ] = useState("");
    const [bgColor, setBgColor] = useState("ffffff"); 
    const [waiting, setWaiting] = useState(false);

    // instead of writing 20 buttons manually we can generate them dynamically
    const avatars = Array.from({ length: 20}, (_, i) => i + 1);

    function handleAvatarClick(id) {
        //html button.addEventListener("click")

        setSelectedAvatar(id);
    }

    function handleSubmit(){
        //basic validation before continuing
        if (!selectedAvatar || username === "") {
            alert("please choose an avatar and username");
        }

        //store to firebase
        const userData = {
            avatar:selectedAvatar, 
            username: username, 
            color: bgColor
        };

        console.log(userData);

        //show waiting overlay
        setWaiting(true);
    }

    return(
        //body section 
        <main className="app-shell">
            {/*navigation bar*/}
            <nav className="nav-header">
                <div className="nav-logo">
                    {/*img components*/}
                    <img src="/poll/assets/logo/logo.png" alt="Mirror XR Logo" width={120} height={60}/>
                </div>
            </nav>
            <div className="app-content">
                <div className="profile-container">
                    <h2 className="choose-title">Choose your avatar</h2>
                    <div className="avatar-grid">
                        {/*instead of 20 avatar buttons we have one dynamic button*/}
                        {avatars.map((id) => (
                            <button key={id} className={`avatar ${selectedAvatar === id ? "selected" : ""}`} onClick = {() => handleAvatarClick(id)}>
                            <Image src={`/avatars/${String(id).padStart(2, "0").png}`} alt={`Avatar ${id}`} width={80} height={80}/>
                            </button>

                            //react event handling replaces addEventListener


                        ))}
                    </div>
                    <p className="color-label">Choose Background Color</p>
                    <div className="avatar-background">
                        {/*input changes with onChange instead of DOM events*/}
                        <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}/>
                    </div>
                    <div className="bottom-bar">
                        <div className="selected-avatar">
                            {/*conditional rendering. only show avatar if selected one*/}
                            {selectedAvatar && (
                                <Image src={`/avatars/${String(selectedAvatar).padStart(2,"0")}.png`} width={70} height={70} alt="selected avatar"/>

                            )}
                        </div>
                        {/*controlled input field */}
                        <input type="text" placeholder="choose a username" value={username} onChange={(e) => setUsername(e.target.value)}/>
                        <button className="next-button" onClick={handleSubmit}>Submit</button>
                    </div>
                    {/*waiting overlay instead of manually hiding or showing elements*/}
                    {waiting && (
                        <div className="waiting-overlay">
                            <div className="waiting-content">
                                <h2>You're In!</h2>
                                <p> Waiting for game to begin...</p>
                            </div>
                        </div>
                        
                    )}
                </div>
            </div>
        </main>
    );
}