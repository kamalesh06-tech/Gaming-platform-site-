import React, { useState } from "react";
import { useTheme } from "../context/ThemeContext";

function Explore({ games }) {
  const { theme } = useTheme();

  // 💡 CENTRAL GAMES DATABASE (3 Core + 4 Premium Additions = 7 Total)
  const allVaultGames = [
    // --- 3 CORE TOURNAMENT TITLES ---
    {
      id: "core-1",
      title: "Valorant Mobile",
      description: "A 5v5 character-based tactical shooter where precise gunplay meets unique agent abilities. Engineered for high-stakes competitive mobile operations.",
      image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80",
      youtubeUrl: "https://www.youtube.com/watch?v=e_E9W2vsRbA",
      platformUrl: "https://play.google.com/store/apps/details?id=com.riotgames.valorant",
      platformName: "PLAYSTORE"
    },
    {
      id: "core-2",
      title: "BGMI",
      description: "Battlegrounds Mobile India. Drop into iconic maps, scavenge for tactical hardware, and outlast your adversaries in intense 100-player battle royale arenas.",
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
      youtubeUrl: "https://www.youtube.com/watch?v=uCd6Z5xjWCo",
      platformUrl: "https://play.google.com/store/apps/details?id=com.pubg.imobile",
      platformName: "PLAYSTORE"
    },
    {
      id: "core-3",
      title: "PUBG Mobile",
      description: "The original global battle royale masterpiece. Experience massive tactical maps, realistic gunplay settings, and seamless fast-paced survival combat action.",
      image: "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=600&q=80",
      youtubeUrl: "https://www.youtube.com/watch?v=uCd6Z5xjWCo",
      platformUrl: "https://play.google.com/store/apps/details?id=com.tencent.ig",
      platformName: "PLAYSTORE"
    },
    {
      id: "premium-1",
      title: "Marvel Rivals",
      description: "An all-new cooperative superhero team shooter. Assemble an all-star squad, choose unique power combinations, and clash in dynamic destructible environments.",
      image: "https://i.pinimg.com/originals/fe/3f/b9/fe3fb93c184d17c851fb627039b99dbf.jpg",
      youtubeUrl: "https://www.youtube.com/watch?v=Sg2Dbgx68w0",
      platformUrl: "https://store.steampowered.com/app/2767030/Marvel_Rivals/",
      platformName: "STEAM VAULT"
    },
    {
      id: "premium-2",
      title: "Spider-Man 2",
      description: "Swing, jump, and utilize the new Web Wings to travel across Marvel's New York, switching between Peter Parker and Miles Morales to battle iconic threats.",
      image: "https://wallpapers.com/images/hd/falling-spiderman-in-pink-aesthetic-ow94zjd06ibbupbd.jpg",
      youtubeUrl: "https://www.youtube.com/watch?v=qzA1c4Q5KMc",
      platformUrl: "https://store.playstation.com/concept/10002456/",
      platformName: "PS STORE"
    },
    {
      id: "premium-3",
      title: "Free Fire MAX",
      description: "Designed exclusively to deliver a premium gameplay experience in a Battle Royale. Enjoy a variety of exciting game modes with all Free Fire players via exclusive Firelink technology.",
      image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80",
      youtubeUrl: "https://www.youtube.com/watch?v=M9725f77T0M",
      platformUrl: "https://play.google.com/store/apps/details?id=com.dts.freefiremax",
      platformName: "PLAYSTORE"
    }
    ,
    {
      id: "premium-4",
      title: "Call of Duty: Warzone",
      description: "Drop into a large-scale free-to-play battle royale with squad tactics, contracts, and fast-paced competitive firefights.",
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
      youtubeUrl: "https://www.youtube.com/results?search_query=call+of+duty+warzone+official+trailer",
      platformUrl: "https://www.callofduty.com/warzone",
      platformName: "PLAY / DOWNLOAD"
    }
  ];

  // External marketplace navigations
  const handlePlayStoreRedirect = () => {
    window.open("https://play.google.com/store/apps/category/GAME", "_blank", "noopener,noreferrer");
  };

  const handleOnlineGamesRedirect = () => {
    window.open("https://www.crazygames.com", "_blank", "noopener,noreferrer");
  };

  return (
    <section id="explore-section" className="explore-section" style={{ padding: "4rem 2rem 5rem 2rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        
        {/* Title uses the global class to receive text colors */}
        <h2 className="section-title" style={{ textAlign: "center", marginBottom: "2.5rem", fontSize: "2rem" }}>
          EXPLORE TOURNAMENT GAMES
        </h2>
        
        <div className="games-grid" style={{ marginTop: "0" }}>
          {allVaultGames.map((game) => (
            /* 💡 Using className="game-card" to allow responsive theme styling from app.css */
            <div 
              key={game.id} 
              className="game-card" 
              style={{ 
                display: "flex", 
                flexDirection: "column", 
                justifyContent: "space-between" 
              }}
            >
              <div>
                <img 
                  src={game.image} 
                  alt={game.title} 
                  className="game-card-img" 
                />
                
                <div className="game-card-body" style={{ paddingBottom: "0.5rem" }}>
                  <h3 className="game-card-title">{game.title}</h3>
                  <p className="game-card-text">{game.description}</p>
                </div>
              </div>

              {/* ACTION GROUP CONTROLS */}
              <div style={{ padding: "0 1.5rem 1.5rem 1.5rem", display: "flex", flexWrap: "wrap", gap: "0.8rem" }}>
                
                {/* WATCH TRAILER BUTTON */}
                <a 
                  href={game.youtubeUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    flex: "1 1 auto", 
                    textAlign: "center", 
                    background: "transparent", 
                    border: "1px solid #ff5722", 
                    color: "#ff5722", 
                    padding: "0.6rem 1rem", 
                    borderRadius: "4px", 
                    textDecoration: "none", 
                    fontWeight: "bold", 
                    fontSize: "0.8rem", 
                    transition: "0.3s" 
                  }}
                >
                  WATCH TRAILER
                </a>

                {/* PLAY / DOWNLOAD PLATFORM BUTTON */}
                {game.platformUrl && (
                  <a 
                    href={game.platformUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ 
                      flex: "1 1 auto", 
                      textAlign: "center", 
                      background: "#ff5722", 
                      border: "1px solid #ff5722", 
                      color: "#fff", 
                      padding: "0.6rem 1rem", 
                      borderRadius: "4px", 
                      textDecoration: "none", 
                      fontWeight: "bold", 
                      fontSize: "0.8rem", 
                      transition: "0.3s" 
                    }}
                  >
                    {game.platformName || "PLAY NOW"} &rarr;
                  </a>
                )}
              </div>

            </div>
          ))}
        </div>

        {/* --- DUAL INTERACTIVE ACTION ROUTING CONTROLS --- */}
        <div style={{ display: "flex", justifyContent: "center", gap: "1.2rem", marginTop: "4rem", flexWrap: "wrap" }}>
          
          {/* MORE GAMES BUTTON (PLAY STORE) */}
          <button
            onClick={handlePlayStoreRedirect}
            style={{ 
              padding: "0.85rem 2.5rem", 
              background: "transparent", 
              border: "1px solid #ff5722", 
              color: "#ff5722", 
              borderRadius: "4px", 
              fontWeight: "bold", 
              cursor: "pointer", 
              fontSize: "0.9rem",
              textTransform: "uppercase",
              transition: "0.3s"
            }}
            onMouseEnter={(e) => { e.target.style.background = "rgba(255,87,34,0.1)"; }}
            onMouseLeave={(e) => { e.target.style.background = "transparent"; }}
          >
            More Games (Play Store) 
          </button>

          {/* PLAY ONLINE BUTTON (CRAZY GAMES) */}
          <button
            onClick={handleOnlineGamesRedirect}
            style={{ 
              padding: "0.85rem 2.5rem", 
              background: "#ff5722", 
              color: "#fff", 
              border: "none", 
              borderRadius: "4px", 
              fontWeight: "bold", 
              cursor: "pointer", 
              fontSize: "0.9rem",
              textTransform: "uppercase",
              boxShadow: "0 4px 14px rgba(255, 87, 34, 0.3)",
              transition: "0.3s"
            }}
            onMouseEnter={(e) => { e.target.style.background = "#e64a19"; }}
            onMouseLeave={(e) => { e.target.style.background = "#ff5722"; }}
          >
            Play Online (CrazyGames) 
          </button>
        </div>

      </div>
    </section>
  );
}

export default Explore;