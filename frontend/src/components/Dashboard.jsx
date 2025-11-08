// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut } from "lucide-react";

// export default function Dashboard({ onLogout }) {
//   const [prompt, setPrompt] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);

//   // Use useCallback to prevent re-creating the function on every render
//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", {
//         credentials: "include",
//       });

//       if (!res.ok) {
//         if (res.status === 401) {
//           throw new Error("Authorization failed. Please log in again.");
//         }
//         throw new Error("Failed to fetch history");
//       }

//       const data = await res.json();
//       setImageHistory(data);
//       if (data.length > 0) {
//         setLatestImage(data[0]);
//       } else {
//         setLatestImage(null);
//       }
//     } catch (err) {
//       console.error("Failed to fetch image history:", err);
//       if (err.message.includes("Authorization failed")) {
//         onLogout();
//       }
//     }
//   }, [onLogout]);

//   // Main useEffect to fetch history when the component mounts
//   useEffect(() => {
//     fetchHistory();
//   }, [fetchHistory]);

//   const handleLogout = async () => {
//     try {
//       await fetch("http://localhost:5001/api/logout", {
//         method: "POST",
//         credentials: "include",
//       });
//     } catch (err) {
//       console.error("Logout API error:", err);
//     } finally {
//       localStorage.removeItem("token");
//       onLogout();
//     }
//   };

//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim()) return;

//     setIsGenerating(true);

//     try {
//       console.log("1. Starting image generation...");

//       // Generate image - this now automatically saves to MongoDB
//       const apiRes = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ prompt }),
//       });

//       console.log("2. Generation API response status:", apiRes.status);

//       if (!apiRes.ok) {
//         const errorText = await apiRes.text();
//         console.error("Generation API error:", errorText);
//         throw new Error(`Generation failed with status: ${apiRes.status}`);
//       }

//       const apiData = await apiRes.json();
//       console.log("3. Generation API response:", apiData);

//       let { imageUrl } = apiData;
//       if (!imageUrl) throw new Error("No image URL returned from API");

//       // Fix Windows path issue - replace backslashes with forward slashes
//       imageUrl = imageUrl.replace(/\\/g, '/');
//       console.log("4. Fixed image URL:", imageUrl);

//       // ✅ No need to save separately - image is already saved in the /generate endpoint
//       console.log("5. Image automatically saved to database during generation");

//       // Refresh history to get the latest image
//       await fetchHistory();
//       console.log("6. History refreshed successfully!");

//     } catch (err) {
//       console.error("❌ Image generation process failed:", err);
//       alert(`Failed to generate image: ${err.message}`);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };

//   return (
//     <div className="min-h-screen bg-gray-900">
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between h-16 items-center">
//             <div className="flex items-center space-x-4">
//               <Sparkles className="h-8 w-8 text-blue-400" />
//               <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//             </div>
//             <div className="flex items-center space-x-4">
//               <button
//                 onClick={() => setCurrentView("generate")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${
//                   currentView === "generate" 
//                     ? "bg-blue-600 text-white" 
//                     : "text-gray-400 hover:text-white"
//                 }`}
//               >
//                 <ImageIcon className="h-4 w-4" />
//                 <span>Generate</span>
//               </button>
//               <button
//                 onClick={() => setCurrentView("history")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${
//                   currentView === "history" 
//                     ? "bg-blue-600 text-white" 
//                     : "text-gray-400 hover:text-white"
//                 }`}
//               >
//                 <History className="h-4 w-4" />
//                 <span>History</span>
//               </button>
//               <button
//                 onClick={handleLogout}
//                 className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded"
//               >
//                 <LogOut className="h-4 w-4" />
//                 <span>Logout</span>
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="max-w-2xl mx-auto">
//             <form onSubmit={handleGenerate} className="space-y-6">
//               <div>
//                 <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
//                   Describe your image
//                 </label>
//                 <textarea
//                   id="prompt"
//                   rows={3}
//                   value={prompt}
//                   onChange={(e) => setPrompt(e.target.value)}
//                   placeholder="A beautiful sunset over mountains with reflective lake..."
//                   className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   disabled={isGenerating}
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={!prompt.trim() || isGenerating}
//                 className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
//               >
//                 {isGenerating ? (
//                   <>
//                     <Loader2 className="h-5 w-5 animate-spin mr-2" />
//                     Generating...
//                   </>
//                 ) : (
//                   <>
//                     <Sparkles className="h-5 w-5 mr-2" />
//                     Generate Image
//                   </>
//                 )}
//               </button>
//             </form>

//             {latestImage && (
//               <div className="mt-8">
//                 <h2 className="text-lg font-medium text-white mb-4">Latest Image</h2>
//                 <div className="bg-gray-800 rounded-lg p-4">
//                   <img 
//                     src={latestImage.imageUrl} 
//                     alt={latestImage.prompt}
//                     className="w-full h-auto rounded"
//                     onError={(e) => {
//                       console.error("Image failed to load:", latestImage.imageUrl);
//                       e.target.style.display = 'none';
//                     }}
//                   />
//                   <p className="text-gray-300 mt-2">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-1">
//                     {new Date(latestImage.createdAt).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <h2 className="text-2xl font-bold text-white mb-6">Your Image History</h2>
//             {imageHistory.length === 0 ? (
//               <p className="text-gray-400 text-center">No images generated yet.</p>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div key={image.id || image._id} className="bg-gray-800 rounded-lg p-4">
//                     <img 
//                       src={image.imageUrl} 
//                       alt={image.prompt}
//                       className="w-full h-auto rounded mb-2"
//                       onError={(e) => {
//                         console.error("Image failed to load:", image.imageUrl);
//                         e.target.style.display = 'none';
//                       }}
//                     />
//                     <p className="text-gray-300 text-sm">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">
//                       {new Date(image.createdAt).toLocaleString()}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// ****************************************************************************************** */
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut } from "lucide-react";

// export default function Dashboard({ onLogout }) {
//   const [prompt, setPrompt] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);

//   // Check authentication on component mount
//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", {
//           credentials: "include",
//         });

//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else {
//           onLogout();
//         }
//       } catch (err) {
//         console.error("Auth check failed:", err);
//         onLogout();
//       }
//     };

//     checkAuth();
//   }, [onLogout]);

//   // Use useCallback to prevent re-creating the function on every render
//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", {
//         credentials: "include",
//       });

//       if (!res.ok) {
//         if (res.status === 401) {
//           throw new Error("Authorization failed. Please log in again.");
//         }
//         throw new Error("Failed to fetch history");
//       }

//       const data = await res.json();
//       setImageHistory(data);
//       if (data.length > 0) {
//         setLatestImage(data[0]);
//       } else {
//         setLatestImage(null);
//       }
//     } catch (err) {
//       console.error("Failed to fetch image history:", err);
//       if (err.message.includes("Authorization failed")) {
//         onLogout();
//       }
//     }
//   }, [onLogout]);

//   // Main useEffect to fetch history when the component mounts
//   useEffect(() => {
//     if (user) {
//       fetchHistory();
//     }
//   }, [fetchHistory, user]);

//   const handleLogout = async () => {
//     try {
//       await fetch("http://localhost:5001/api/logout", {
//         method: "POST",
//         credentials: "include",
//       });
//     } catch (err) {
//       console.error("Logout API error:", err);
//     } finally {
//       localStorage.removeItem("token");
//       onLogout();
//     }
//   };

//   // In your handleGenerate function in Dashboard.jsx
//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim()) return;

//     setIsGenerating(true);

//     try {
//       console.log("1. Starting image generation...");

//       const apiRes = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt }),
//       });

//       console.log("2. Generation API response status:", apiRes.status);

//       if (!apiRes.ok) {
//         const errorText = await apiRes.text();
//         console.error("Generation API error:", errorText);
//         throw new Error(`Generation failed with status: 
//         ${apiRes.status}`);
//       }

//       const apiData = await apiRes.json();
//       console.log("3. Generation API response:", apiData);

//       // ✅ Now we get imageData instead of imageUrl
//       const { imageData, id } = apiData;
//       if (!imageData) throw new Error("No image data returned from API");

//       console.log("4. Image saved directly to MongoDB with data URL");

//       // Refresh history to get the latest image
//       await fetchHistory();
//       console.log("5. History refreshed successfully!");

//     } catch (err) {
//       console.error("❌ Image generation process failed:", err);
//       alert(`Failed to generate image: ${err.message}`);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };
//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//         <div className="text-white">
//           <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
//           <p>Checking authentication...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-900">
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between h-16 items-center">
//             <div className="flex items-center space-x-4">
//               <Sparkles className="h-8 w-8 text-blue-400" />
//               <div>
//                 <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//                 <p className="text-xs text-gray-400">Welcome, {user.name}</p>
//               </div>
//             </div>
//             <div className="flex items-center space-x-4">
//               <button
//                 onClick={() => setCurrentView("generate")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate"
//                   ? "bg-blue-600 text-white"
//                   : "text-gray-400 hover:text-white"
//                   }`}
//               >
//                 <ImageIcon className="h-4 w-4" />
//                 <span>Generate</span>
//               </button>
//               <button
//                 onClick={() => setCurrentView("history")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history"
//                   ? "bg-blue-600 text-white"
//                   : "text-gray-400 hover:text-white"
//                   }`}
//               >
//                 <History className="h-4 w-4" />
//                 <span>History</span>
//               </button>
//               <button
//                 onClick={handleLogout}
//                 className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors"
//               >
//                 <LogOut className="h-4 w-4" />
//                 <span>Logout</span>
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="max-w-2xl mx-auto">
//             <form onSubmit={handleGenerate} className="space-y-6">
//               <div>
//                 <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
//                   Describe your image
//                 </label>
//                 <textarea
//                   id="prompt"
//                   rows={3}
//                   value={prompt}
//                   onChange={(e) => setPrompt(e.target.value)}
//                   placeholder="A beautiful sunset over mountains with reflective lake..."
//                   className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
//                   disabled={isGenerating}
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={!prompt.trim() || isGenerating}
//                 className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
//               >
//                 {isGenerating ? (
//                   <>
//                     <Loader2 className="h-5 w-5 animate-spin mr-2" />
//                     Generating...
//                   </>
//                 ) : (
//                   <>
//                     <Sparkles className="h-5 w-5 mr-2" />
//                     Generate Image
//                   </>
//                 )}
//               </button>
//             </form>

//             {latestImage && (
//               <div className="mt-8">
//                 <h2 className="text-lg font-medium text-white mb-4">Latest Image</h2>
//                 <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
//                   <img
//                     src={latestImage.imageUrl}
//                     alt={latestImage.prompt}
//                     className="w-full h-auto rounded-lg max-h-96 object-contain bg-gray-900"
//                     onError={(e) => {
//                       console.error("Image failed to load:", latestImage.imageUrl);
//                       e.target.style.display = 'none';
//                       // Show error message
//                       const errorDiv = e.target.nextElementSibling;
//                       if (errorDiv) errorDiv.style.display = 'block';
//                     }}
//                   />
//                   <div className="hidden bg-gray-900 rounded-lg p-8 text-center">
//                     <p className="text-gray-400">Image failed to load</p>
//                     <p className="text-gray-500 text-sm mt-2">{latestImage.imageUrl}</p>
//                   </div>
//                   <p className="text-gray-300 mt-4 text-sm">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-2">
//                     Created: {new Date(latestImage.createdAt).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-white">Your Image History</h2>
//               <p className="text-gray-400">
//                 {imageHistory.length} image{imageHistory.length !== 1 ? 's' : ''} generated
//               </p>
//             </div>
//             {imageHistory.length === 0 ? (
//               <div className="text-center py-12">
//                 <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
//                 <p className="text-gray-400 text-lg">No images generated yet.</p>
//                 <p className="text-gray-500 mt-2">Create your first AI-generated image!</p>
//                 <button
//                   onClick={() => setCurrentView("generate")}
//                   className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
//                 >
//                   Generate Image
//                 </button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div key={image.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors">
//                     <img
//                       src={image.imageUrl}
//                       alt={image.prompt}
//                       className="w-full h-48 object-cover rounded-lg mb-3 bg-gray-900"
//                       onError={(e) => {
//                         console.error("Image failed to load:", image.imageUrl);
//                         e.target.style.display = 'none';
//                         // Show error message
//                         const errorDiv = e.target.nextElementSibling;
//                         if (errorDiv) errorDiv.style.display = 'block';
//                       }}
//                     />
//                     <div className="hidden bg-gray-900 rounded-lg p-4 text-center h-48 flex items-center justify-center">
//                       <p className="text-gray-400 text-sm">Image unavailable</p>
//                     </div>
//                     <p className="text-gray-300 text-sm truncate">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">
//                       {new Date(image.createdAt).toLocaleString()}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
/****************************************************************************** */
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut } from "lucide-react";

// export default function Dashboard({ onLogout }) {
//   const [prompt, setPrompt] = useState("");
//   const [width, setWidth] = useState(1024);
//   const [height, setHeight] = useState(1024);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);

//   // Check authentication on mount
//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", { credentials: "include" });
//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else {
//           onLogout();
//         }
//       } catch (err) {
//         console.error("Auth check failed:", err);
//         onLogout();
//       }
//     };
//     checkAuth();
//   }, [onLogout]);

//   // Fetch history
//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", { credentials: "include" });
//       if (!res.ok) throw new Error("Failed to fetch history");
//       const data = await res.json();
//       setImageHistory(data);
//       setLatestImage(data.length > 0 ? data[0] : null);
//     } catch (err) {
//       console.error(err);
//       onLogout();
//     }
//   }, [onLogout]);

//   useEffect(() => { if (user) fetchHistory(); }, [fetchHistory, user]);

//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim()) return;

//     setIsGenerating(true);
//     try {
//       const apiRes = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt, width, height })
//       });
//       if (!apiRes.ok) throw new Error(`Generation failed: ${apiRes.status}`);
//       await fetchHistory(); // Refresh history
//     } catch (err) {
//       console.error(err);
//       alert(`Failed to generate image: ${err.message}`);
//     }
//     setIsGenerating(false);
//     setPrompt("");
//   };

//   if (!user) return (
//     <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//       <Loader2 className="h-8 w-8 animate-spin text-white" />
//       <p className="text-white mt-2">Checking authentication...</p>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gray-900">
//       {/* Navbar code here (unchanged) */}

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="max-w-2xl mx-auto">
//             <form onSubmit={handleGenerate} className="space-y-4">
//               <div>
//                 <label className="block text-sm text-gray-300 mb-1">Describe your image</label>
//                 <textarea
//                   rows={3}
//                   value={prompt}
//                   onChange={(e) => setPrompt(e.target.value)}
//                   placeholder="A beautiful sunset over mountains..."
//                   className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500"
//                   disabled={isGenerating}
//                 />
//               </div>

//               <div className="flex gap-4">
//                 <div>
//                   <label className="block text-sm text-gray-300 mb-1">Width (px)</label>
//                   <input
//                     type="number"
//                     value={width}
//                     onChange={(e) => setWidth(Number(e.target.value))}
//                     min={64}
//                     step={64}
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm text-gray-300 mb-1">Height (px)</label>
//                   <input
//                     type="number"
//                     value={height}
//                     onChange={(e) => setHeight(Number(e.target.value))}
//                     min={64}
//                     step={64}
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
//                   />
//                 </div>
//               </div>

//               <button
//                 type="submit"
//                 disabled={!prompt.trim() || isGenerating}
//                 className="w-full bg-blue-600 text-white py-3 px-4 rounded-md flex items-center justify-center disabled:opacity-50"
//               >
//                 {isGenerating ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
//                 {isGenerating ? "Generating..." : "Generate Image"}
//               </button>
//             </form>

//             {latestImage && (
//               <div className="mt-6">
//                 <img src={latestImage.imageUrl} alt={latestImage.prompt} className="w-full h-auto rounded-lg" />
//                 <p className="text-gray-300 mt-2">{latestImage.prompt}</p>
//               </div>
//             )}
//           </div>
//         )}

//         {/* History view unchanged */}
//       </div>
//     </div>
//   );
// }
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut } from "lucide-react";

// export default function Dashboard({ onLogout }) {
//   const [prompt, setPrompt] = useState("");
//   const [width, setWidth] = useState(512);
//   const [height, setHeight] = useState(512);
//   const [error, setError] = useState(""); // ✅ new
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", {
//           credentials: "include",
//         });
//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else onLogout();
//       } catch (err) {
//         console.error("Auth check failed:", err);
//         onLogout();
//       }
//     };
//     checkAuth();
//   }, [onLogout]);

//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", {
//         credentials: "include",
//       });
//       if (!res.ok) {
//         if (res.status === 401) throw new Error("Authorization failed.");
//         throw new Error("Failed to fetch history");
//       }
//       const data = await res.json();
//       setImageHistory(data);
//       setLatestImage(data.length > 0 ? data[0] : null);
//     } catch (err) {
//       console.error("Failed to fetch image history:", err);
//       if (err.message.includes("Authorization failed")) onLogout();
//     }
//   }, [onLogout]);

//   useEffect(() => {
//     if (user) fetchHistory();
//   }, [fetchHistory, user]);

//   const handleLogout = async () => {
//     try {
//       await fetch("http://localhost:5001/api/logout", {
//         method: "POST",
//         credentials: "include",
//       });
//     } catch (err) {
//       console.error("Logout API error:", err);
//     } finally {
//       localStorage.removeItem("token");
//       onLogout();
//     }
//   };

//   // ✅ Function to check if width/height are multiples of 64
//   const validateDimensions = () => {
//     if (width % 64 !== 0 || height % 64 !== 0) {
//       setError("⚠️ Width and height must be multiples of 64 (e.g., 256, 512, 1024)");
//       return false;
//     }
//     setError("");
//     return true;
//   };

//   // ✅ Updated generate function
//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim()) return;

//     if (!validateDimensions()) return; // ❗ validation check

//     setIsGenerating(true);
//     try {
//       const apiRes = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt, width, height }),
//       });

//       if (!apiRes.ok) {
//         const errorText = await apiRes.text();
//         console.error("Generation API error:", errorText);
//         throw new Error(`Generation failed with status: ${apiRes.status}`);
//       }

//       const apiData = await apiRes.json();
//       if (!apiData.imageData) throw new Error("No image data returned from API");

//       await fetchHistory();
//     } catch (err) {
//       console.error("❌ Image generation process failed:", err);
//       alert(`Failed to generate image: ${err.message}`);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };

//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//         <div className="text-white">
//           <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
//           <p>Checking authentication...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-900">
//       {/* NAVBAR */}
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between h-16 items-center">
//             <div className="flex items-center space-x-4">
//               <Sparkles className="h-8 w-8 text-blue-400" />
//               <div>
//                 <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//                 <p className="text-xs text-gray-400">Welcome, {user.name}</p>
//               </div>
//             </div>
//             <div className="flex items-center space-x-4">
//               <button
//                 onClick={() => setCurrentView("generate")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate"
//                     ? "bg-blue-600 text-white"
//                     : "text-gray-400 hover:text-white"
//                   }`}
//               >
//                 <ImageIcon className="h-4 w-4" />
//                 <span>Generate</span>
//               </button>
//               <button
//                 onClick={() => setCurrentView("history")}
//                 className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history"
//                     ? "bg-blue-600 text-white"
//                     : "text-gray-400 hover:text-white"
//                   }`}
//               >
//                 <History className="h-4 w-4" />
//                 <span>History</span>
//               </button>
//               <button
//                 onClick={handleLogout}
//                 className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors"
//               >
//                 <LogOut className="h-4 w-4" />
//                 <span>Logout</span>
//               </button>
//             </div>
//           </div>
//         </div>
//       </nav>

//       {/* MAIN SECTION */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="max-w-2xl mx-auto">
//             <form onSubmit={handleGenerate} className="space-y-6">
//               <div>
//                 <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
//                   Describe your image
//                 </label>
//                 <textarea
//                   id="prompt"
//                   rows={3}
//                   value={prompt}
//                   onChange={(e) => setPrompt(e.target.value)}
//                   placeholder="A beautiful sunset over mountains with reflective lake..."
//                   className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
//                   disabled={isGenerating}
//                 />
//               </div>

//               {/* ✅ Width and Height Inputs */}
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label htmlFor="width" className="block text-sm font-medium text-gray-300 mb-2">
//                     Width (px)
//                   </label>
//                   <input
//                     id="width"
//                     type="number"
//                     min="64"
//                     max="2048"
//                     step="64" // ✅ allow only steps of 64
//                     value={width}
//                     onChange={(e) => setWidth(Number(e.target.value))}
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     disabled={isGenerating}
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="height" className="block text-sm font-medium text-gray-300 mb-2">
//                     Height (px)
//                   </label>
//                   <input
//                     id="height"
//                     type="number"
//                     min="64"
//                     max="2048"
//                     step="64" // ✅ allow only steps of 64
//                     value={height}
//                     onChange={(e) => setHeight(Number(e.target.value))}
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                     disabled={isGenerating}
//                   />
//                 </div>
//               </div>

//               {/* ✅ Show Error Message */}
//               {error && <p className="text-red-400 text-sm">{error}</p>}

//               <button
//                 type="submit"
//                 disabled={!prompt.trim() || isGenerating}
//                 className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
//               >
//                 {isGenerating ? (
//                   <>
//                     <Loader2 className="h-5 w-5 animate-spin mr-2" />
//                     Generating...
//                   </>
//                 ) : (
//                   <>
//                     <Sparkles className="h-5 w-5 mr-2" />
//                     Generate Image
//                   </>
//                 )}
//               </button>
//             </form>

//             {/* Latest image display */}
//             {latestImage && (
//               <div className="mt-8">
//                 <h2 className="text-lg font-medium text-white mb-4">Latest Image</h2>
//                 <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
//                   <img
//                     src={latestImage.imageUrl}
//                     alt={latestImage.prompt}
//                     className="w-full h-auto rounded-lg max-h-96 object-contain bg-gray-900"
//                   />
//                   <p className="text-gray-300 mt-4 text-sm">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-2">
//                     Created: {new Date(latestImage.createdAt).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-white">Your Image History</h2>
//               <p className="text-gray-400">
//                 {imageHistory.length} image{imageHistory.length !== 1 ? "s" : ""} generated
//               </p>
//             </div>

//             {imageHistory.length === 0 ? (
//               <div className="text-center py-12">
//                 <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
//                 <p className="text-gray-400 text-lg">No images generated yet.</p>
//                 <button
//                   onClick={() => setCurrentView("generate")}
//                   className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
//                 >
//                   Generate Image
//                 </button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div
//                     key={image.id}
//                     className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
//                   >
//                     <img
//                       src={image.imageUrl}
//                       alt={image.prompt}
//                       className="w-full h-48 object-cover rounded-lg mb-3 bg-gray-900"
//                     />
//                     <p className="text-gray-300 text-sm truncate">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">
//                       {new Date(image.createdAt).toLocaleString()}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
/* 2ND CORRECT ***********************************************************************************************/
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut } from "lucide-react";

// export default function Dashboard({ onLogout }) {
//   const [prompt, setPrompt] = useState("");
//   const [width, setWidth] = useState(512);
//   const [height, setHeight] = useState(512);
//   const [error, setError] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);

//   // ---------------- AUTH ----------------
//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", { credentials: "include" });
//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else onLogout();
//       } catch {
//         onLogout();
//       }
//     };
//     checkAuth();
//   }, [onLogout]);

//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", { credentials: "include" });
//       if (!res.ok) {
//         if (res.status === 401) throw new Error("Authorization failed.");
//         throw new Error("Failed to fetch history");
//       }
//       const data = await res.json();
//       setImageHistory(data);
//       setLatestImage(data.length > 0 ? data[0] : null);
//     } catch (err) {
//       if (err.message.includes("Authorization failed")) onLogout();
//     }
//   }, [onLogout]);

//   useEffect(() => { if (user) fetchHistory(); }, [fetchHistory, user]);

//   const handleLogout = async () => {
//     try { await fetch("http://localhost:5001/api/logout", { method: "POST", credentials: "include" }); }
//     finally { localStorage.removeItem("token"); onLogout(); }
//   };

//   // ---------------- VALIDATION ----------------
//   const validateDimensions = () => {
//     if (width % 64 !== 0 || height % 64 !== 0) {
//       setError("⚠️ Width and height must be multiples of 64 (e.g., 256, 512, 1024)");
//       return false;
//     }
//     setError("");
//     return true;
//   };

//   // ---------------- GENERATE IMAGE ----------------
//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim() || !validateDimensions()) return;

//     setIsGenerating(true);
//     try {
//       const res = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt, width, height })
//       });
//       if (!res.ok) throw new Error("Image generation failed");
//       await fetchHistory();
//     } catch (err) {
//       alert(err.message);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };

//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
//         <p className="text-white">Checking authentication...</p>
//       </div>
//     );
//   }

//   // ---------------- RENDER ----------------
//   return (
//     <div className="min-h-screen bg-gray-900">
//       {/* NAVBAR */}
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-16 items-center">
//           <div className="flex items-center space-x-4">
//             <Sparkles className="h-8 w-8 text-blue-400" />
//             <div>
//               <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//               <p className="text-xs text-gray-400">Welcome, {user.name}</p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-4">
//             <button onClick={() => setCurrentView("generate")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <ImageIcon className="h-4 w-4" /><span>Generate</span>
//             </button>
//             <button onClick={() => setCurrentView("history")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <History className="h-4 w-4" /><span>History</span>
//             </button>
//             <button onClick={handleLogout} className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors">
//               <LogOut className="h-4 w-4" /><span>Logout</span>
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* MAIN */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="max-w-2xl mx-auto">
//             <form onSubmit={handleGenerate} className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-gray-300 mb-2">Describe your image</label>
//                 <textarea
//                   rows={3}
//                   value={prompt}
//                   onChange={(e) => setPrompt(e.target.value)}
//                   placeholder="A beautiful sunset over mountains..."
//                   className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
//                   disabled={isGenerating}
//                 />
//               </div>

//               {/* Width & Height */}
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-300 mb-2">Width (px)</label>
//                   <input type="number" min="64" max="2048" step="64" value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={isGenerating} />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-300 mb-2">Height (px)</label>
//                   <input type="number" min="64" max="2048" step="64" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" disabled={isGenerating} />
//                 </div>
//               </div>

//               {error && <p className="text-red-400 text-sm">{error}</p>}

//               <button type="submit" disabled={!prompt.trim() || isGenerating} className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
//                 {isGenerating ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Generating...</> : <><Sparkles className="h-5 w-5 mr-2" />Generate Image</>}
//               </button>
//             </form>

//             {/* Latest Image */}
//             {latestImage && (
//               <div className="mt-8">
//                 <h2 className="text-lg font-medium text-white mb-4">Latest Image</h2>
//                 <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
//                   <img
//                     src={latestImage.imageUrl}
//                     alt={latestImage.prompt}
//                     width={latestImage.width}  // ✅ exact width
//                     height={latestImage.height} // ✅ exact height
//                     className="rounded-lg object-contain bg-gray-900"
//                   />
//                   <p className="text-gray-300 mt-4 text-sm">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-2">{new Date(latestImage.createdAt).toLocaleString()}</p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-white">Your Image History</h2>
//               <p className="text-gray-400">{imageHistory.length} image{imageHistory.length !== 1 ? "s" : ""} generated</p>
//             </div>

//             {imageHistory.length === 0 ? (
//               <div className="text-center py-12">
//                 <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
//                 <p className="text-gray-400 text-lg">No images generated yet.</p>
//                 <button onClick={() => setCurrentView("generate")} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">Generate Image</button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div key={image.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors">
//                     <img
//                       src={image.imageUrl}
//                       alt={image.prompt}
//                       width={image.width}  // ✅ exact width
//                       height={image.height} // ✅ exact height
//                       className="object-contain rounded-lg mb-3 bg-gray-900"
//                     />
//                     <p className="text-gray-300 text-sm truncate">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">{new Date(image.createdAt).toLocaleString()}</p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
/* 2ND CORRECT ***********************************************************************************************/
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut, X } from "lucide-react";
// import { Download } from "lucide-react";



// export default function Dashboard({ onLogout }) {
//   const [stylesList, setStylesList] = useState([]);
//   const [prompt, setPrompt] = useState("");
//   const [width, setWidth] = useState(512);
//   const [height, setHeight] = useState(512);
//   const [error, setError] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);
//   const [modalImage, setModalImage] = useState(null); // ✅ for modal
//   const [numImages, setNumImages] = useState(1);

//   // ---------------- AUTH ----------------
//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", { credentials: "include" });
//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else onLogout();
//       } catch {
//         onLogout();
//       }
//     };
//     checkAuth();
//   }, [onLogout]);

//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", { credentials: "include" });
//       if (!res.ok) {
//         if (res.status === 401) throw new Error("Authorization failed.");
//         throw new Error("Failed to fetch history");
//       }
//       const data = await res.json();
//       setImageHistory(data);
//       setLatestImage(data.length > 0 ? data[0] : null);
//     } catch (err) {
//       if (err.message.includes("Authorization failed")) onLogout();
//     }
//   }, [onLogout]);

//   useEffect(() => { if (user) fetchHistory(); }, [fetchHistory, user]);

//   const handleLogout = async () => {
//     try { await fetch("http://localhost:5001/api/logout", { method: "POST", credentials: "include" }); }
//     finally { localStorage.removeItem("token"); onLogout(); }
//   };

//   // ---------------- VALIDATION ----------------
//   const validateDimensions = () => {
//     if (width % 64 !== 0 || height % 64 !== 0) {
//       setError("⚠️ Width and height must be multiples of 64 (e.g., 256, 512, 1024)");
//       return false;
//     }
//     setError("");
//     return true;
//   };

//   // ---------------- GENERATE IMAGE ----------------
//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim() || !validateDimensions()) return;

//     setIsGenerating(true);
//     try {
//       const res = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt, width, height })
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Image generation failed");

//       await fetchHistory(); // refresh history
//     } catch (err) {
//       alert(err.message);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };



//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
//         <p className="text-white">Checking authentication...</p>
//       </div>
//     );
//   }

//   // ---------------- RENDER ----------------
//   return (
//     <div className="min-h-screen bg-gray-900">
//       {/* NAVBAR */}
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-16 items-center">
//           <div className="flex items-center space-x-4">
//             <Sparkles className="h-8 w-8 text-blue-400" />
//             <div>
//               <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//               <p className="text-xs text-gray-400">Welcome, {user.name}</p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-4">
//             <button onClick={() => setCurrentView("generate")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <ImageIcon className="h-4 w-4" /><span>Generate</span>
//             </button>
//             <button onClick={() => setCurrentView("history")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <History className="h-4 w-4" /><span>History</span>
//             </button>
//             <button
//               onClick={() => setCurrentView("styles")}
//               className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "styles" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
//             >
//               <Sparkles className="h-4 w-4" /><span>Explore Styles</span>
//             </button>
//             <button onClick={handleLogout} className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors">
//               <LogOut className="h-4 w-4" /><span>Logout</span>
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* MAIN */}

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
//             {/* Left Column - Input Section */}
//             <div className="space-y-6">
//               <form onSubmit={handleGenerate} className="space-y-6">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-300 mb-2">
//                     Describe your image
//                   </label>
//                   <textarea
//                     rows={4}
//                     value={prompt}
//                     onChange={(e) => setPrompt(e.target.value)}
//                     placeholder="A beautiful sunset over mountains..."
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
//                     disabled={isGenerating}
//                   />
//                   <div className="mt-6">
//                     <h3 className="text-sm font-medium text-gray-300 mb-3">✨ Explore Styles</h3>
//                     <div className="flex overflow-x-auto space-x-4 pb-3 no-scrollbar">
//                       {[
//                         { name: "Watercolor", img: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&q=80" },
//                         { name: "Oil Painting", img: "https://tse4.mm.bing.net/th/id/OIP.RXCajSr4HG1QU9B0QYHmCQHaEJ?cb=12&w=626&h=351&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Anime", img: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/64f94391-de39-45ce-b177-088dabb40b88/dfsnmg8-b3990764-d2ef-4150-b124-e961968218ee.png/v1/fill/w_894,h_894,q_70,strp/anime_style__by_awadhbasha_dfsnmg8-pre.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTAyNCIsInBhdGgiOiJcL2ZcLzY0Zjk0MzkxLWRlMzktNDVjZS1iMTc3LTA4OGRhYmI0MGI4OFwvZGZzbm1nOC1iMzk5MDc2NC1kMmVmLTQxNTAtYjEyNC1lOTYxOTY4MjE4ZWUucG5nIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.YNFhu6nRTBV8z7eokKG0j_wxXqBWFhJcf3TCpbC6-q0" },
//                         { name: "Cyberpunk", img: "https://as2.ftcdn.net/v2/jpg/05/31/85/03/1000_F_531850373_jliYK76g7CDQW9Rp1odRWMHdf8ozUB7c.jpg" },
//                         { name: "Sketch", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZCZZRJoOGmQqtSoOsXYS5HOLl5ianXbZ8QQ&s" },
//                         { name: "3D Render", img: "https://tse2.mm.bing.net/th/id/OIP.ZtQu2yFSKc5ACfSHmEbxzgHaEJ?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Cartoon", img: "https://tse4.mm.bing.net/th/id/OIP.rkXgw4qb56DhrwnklPd-HQHaH_?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Realistic", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80" }
//                       ].map((style) => (
//                         <div
//                           key={style.name}
//                           className="flex-shrink-0 w-36 cursor-pointer transform hover:scale-105 transition duration-200"
//                           onClick={() =>
//                             setPrompt((prev) =>
//                               prev.trim()
//                                 ? `${prev}, ${style.name} style`
//                                 : `${style.name} style`
//                             )
//                           }

//                         >
//                           <div className="w-full h-24 rounded-lg border border-gray-700 overflow-hidden bg-gray-800">
//                             <img
//                               src={style.img}
//                               alt={style.name}
//                               className="w-full h-full object-cover"
//                               onError={(e) => { e.target.src = 'https://via.placeholder.com/150/1e1e1e/FFFFFF?text=Image+Error'; }}
//                             />
//                           </div>
//                           <p className="text-gray-300 text-center text-sm mt-2">{style.name}</p>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Width & Height Inputs */}




//                 {/* Width, Height & Count Inputs */}
//                 <div className="grid grid-cols-3 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">Width (px)</label>
//                     <input
//                       type="number"
//                       min="64"
//                       max="2048"
//                       step="64"
//                       value={width}
//                       onChange={(e) => setWidth(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">Height (px)</label>
//                     <input
//                       type="number"
//                       min="64"
//                       max="2048"
//                       step="64"
//                       value={height}
//                       onChange={(e) => setHeight(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">No. of Images</label>
//                     <input
//                       type="number"
//                       min="1"
//                       max="5"
//                       value={numImages}
//                       onChange={(e) => setNumImages(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>
//                 </div>

//                 {error && <p className="text-red-400 text-sm">{error}</p>}

//                 <button
//                   type="submit"
//                   disabled={!prompt.trim() || isGenerating}
//                   className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                 >
//                   {isGenerating ? (
//                     <>
//                       <Loader2 className="h-5 w-5 animate-spin mr-2" /> Generating...
//                     </>
//                   ) : (
//                     <>
//                       <Sparkles className="h-5 w-5 mr-2" /> Generate Image
//                     </>
//                   )}
//                 </button>
//               </form>
//             </div>

//             {/* Right Column - Latest Image */}
//             <div>
//               {latestImage ? (
//                 <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
//                   <h2 className="text-lg font-medium text-white mb-4">
//                     Latest Image
//                   </h2>
//                   <img
//                     src={latestImage.imageUrl}
//                     alt={latestImage.prompt}
//                     width={latestImage.width}
//                     height={latestImage.height}
//                     className="rounded-lg object-contain bg-gray-900 cursor-pointer mx-auto"
//                     onClick={() => setModalImage(latestImage)}
//                   />
//                   <p className="text-gray-300 mt-4 text-sm">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-2">
//                     {new Date(latestImage.createdAt).toLocaleString()}
//                   </p>
//                 </div>
//               ) : (
//                 <div className="h-full flex flex-col justify-center items-center border border-gray-700 bg-gray-800 rounded-lg p-8 text-gray-400">
//                   <ImageIcon className="h-16 w-16 mb-4 text-gray-600" />
//                   <p>No image generated yet</p>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-white">Your Image History</h2>
//               <p className="text-gray-400">{imageHistory.length} image{imageHistory.length !== 1 ? "s" : ""} generated</p>
//             </div>

//             {imageHistory.length === 0 ? (
//               <div className="text-center py-12">
//                 <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
//                 <p className="text-gray-400 text-lg">No images generated yet.</p>
//                 <button onClick={() => setCurrentView("generate")} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">Generate Image</button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div key={image.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors">
//                     <img
//                       src={image.imageUrl}
//                       alt={image.prompt}
//                       width={image.width}
//                       height={image.height}
//                       className="object-contain rounded-lg mb-3 bg-gray-900 cursor-pointer"
//                       onClick={() => setModalImage(image)} // ✅ click to open modal
//                     />
//                     <p className="text-gray-300 text-sm truncate">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">{new Date(image.createdAt).toLocaleString()}</p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         {/* ---------------- IMAGE MODAL ---------------- */}
//         {/* ---------------- IMAGE MODAL ---------------- */}
//         {modalImage && (
//           <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
//             <div className="relative max-w-[90%] max-h-[90%]">
//               {/* Close button */}
//               <button
//                 onClick={() => setModalImage(null)}
//                 className="absolute top-3 right-3 bg-black bg-opacity-50 rounded-full p-1 hover:bg-opacity-80 transition"
//               >
//                 <X className="h-6 w-6 text-white" />
//               </button>

//               {/* Image */}
//               <img
//                 src={modalImage.imageUrl}
//                 alt={modalImage.prompt}
//                 className="rounded-lg max-w-full max-h-[80vh] object-contain"
//               />

//               {/* Download button */}
//               <a
//                 href={modalImage.imageUrl}
//                 download={`image_${modalImage.id}.png`}
//                 className="absolute bottom-3 right-3 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-80 transition"
//                 title="Download Image"
//               >
//                 <Download className="h-5 w-5 text-white" />
//               </a>
//             </div>
//           </div>
//         )}

//       </div>
//     </div>
//   );
// }
// import React, { useState, useEffect } from "react";
// import {
//   ImageIcon,
//   History,
//   LogOut,
//   Sparkles,
//   Download,
// } from "lucide-react";

// export default function Dashboard() {
//   const [prompt, setPrompt] = useState("");
//   const [generatedImage, setGeneratedImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [currentView, setCurrentView] = useState("generate");
//   const [loading, setLoading] = useState(false);

//   // Fetch previous images (mocked for example)
//   useEffect(() => {
//     // Example placeholder for fetched images
//     setImageHistory([
//       {
//         imageData:
//           "iVBORw0KGgoAAAANSUhEUgAAAAUA" +
//           "AAAFCAYAAACNbyblAAAAHElEQVQI12P4" +
//           "//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==",
//       },
//     ]);
//   }, []);

//   const handleGenerate = async () => {
//     if (!prompt.trim()) return;
//     setLoading(true);
//     try {
//       // Replace with your actual API call to Flask backend
//       const response = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ prompt }),
//       });

//       const data = await response.json();
//       setGeneratedImage(data.image); // base64 string
//       setImageHistory((prev) => [
//         { imageData: data.image },
//         ...prev,
//       ]);
//     } catch (err) {
//       console.error("Error generating image:", err);
//     }
//     setLoading(false);
//   };

//   const handleLogout = () => {
//     alert("Logged out!");
//   };

//   return (
//     <div className="min-h-screen bg-gray-900 text-white p-6">
//       {/* ---------------- NAVBAR ---------------- */}
//       <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
//         <h1 className="text-3xl font-bold flex items-center space-x-2">
//           <ImageIcon className="h-7 w-7 text-blue-400" />
//           <span>Image Generation Dashboard</span>
//         </h1>
//         <div className="flex items-center space-x-4">
//           <button
//             onClick={() => setCurrentView("generate")}
//             className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate"
//               ? "bg-blue-600 text-white"
//               : "text-gray-400 hover:text-white"
//               }`}
//           >
//             <ImageIcon className="h-4 w-4" />
//             <span>Generate</span>
//           </button>

//           <button
//             onClick={() => setCurrentView("history")}
//             className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history"
//               ? "bg-blue-600 text-white"
//               : "text-gray-400 hover:text-white"
//               }`}
//           >
//             <History className="h-4 w-4" />
//             <span>History</span>
//           </button>

//           {/* ✅ Explore Styles Button */}
//           <button
//             onClick={() => setCurrentView("explore")}
//             className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "explore"
//               ? "bg-blue-600 text-white"
//               : "text-gray-400 hover:text-white"
//               }`}
//           >
//             <Sparkles className="h-4 w-4" />
//             <span>Explore Styles</span>
//           </button>

//           <button
//             onClick={handleLogout}
//             className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors"
//           >
//             <LogOut className="h-4 w-4" />
//             <span>Logout</span>
//           </button>
//         </div>
//       </div>

//       {/* ---------------- GENERATE VIEW ---------------- */}
//       {currentView === "generate" && (
//         <div>
//           <h2 className="text-2xl font-semibold mb-4">🧠 Generate Image</h2>
//           <div className="flex space-x-4">
//             <input
//               type="text"
//               value={prompt}
//               onChange={(e) => setPrompt(e.target.value)}
//               placeholder="Enter your prompt..."
//               className="flex-1 p-3 rounded bg-gray-800 border border-gray-700 text-white"
//             />
//             <button
//               onClick={handleGenerate}
//               disabled={loading}
//               className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded text-white font-semibold transition"
//             >
//               {loading ? "Generating..." : "Generate"}
//             </button>
//           </div>

//           {/* Latest Generated Image */}
//           {generatedImage && (
//             <div className="mt-6">
//               <h3 className="text-xl mb-3">🎨 Latest Image</h3>
//               <img
//                 src={`data:image/png;base64,${generatedImage}`}
//                 alt="Generated"
//                 className="w-96 rounded-xl shadow-lg border border-gray-700"
//               />
//               <a
//                 href={`data:image/png;base64,${generatedImage}`}
//                 download="generated.png"
//                 className="flex items-center mt-4 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-md text-white inline-block"
//               >
//                 <Download className="h-4 w-4 mr-2" /> Download
//               </a>
//             </div>
//           )}
//         </div>
//       )}

//       {/* ---------------- HISTORY VIEW ---------------- */}
//       {currentView === "history" && (
//         <div>
//           <h2 className="text-2xl font-semibold mb-6 flex items-center">
//             <History className="h-5 w-5 mr-2 text-blue-400" /> Generation History
//           </h2>
//           {imageHistory.length === 0 ? (
//             <p className="text-gray-400 text-center">No images generated yet.</p>
//           ) : (
//             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
//               {imageHistory.map((img, idx) => (
//                 <div
//                   key={idx}
//                   className="bg-gray-800 p-3 rounded-lg border border-gray-700"
//                 >
//                   <img
//                     src={`data:image/png;base64,${img.imageData}`}
//                     alt={`Generated ${idx}`}
//                     className="w-full h-48 object-cover rounded-md"
//                   />
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       )}

//       {/* ---------------- EXPLORE STYLES VIEW ---------------- */}
//       {currentView === "explore" && (
//         <div className="mt-6">
//           <div className="flex justify-between items-center mb-6">
//             <h2 className="text-2xl font-bold text-white">🎨 Explore Styles</h2>
//             <p className="text-gray-400 text-sm">
//               Discover art styles and quickly apply them to your prompts.
//             </p>
//           </div>

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             {[
//               {
//                 name: "Watercolor",
//                 img: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600&q=80",
//                 desc: "Soft brush texture and pastel tone — dreamy watercolor finish.",
//               },
//               {
//                 name: "Oil Painting",
//                 img: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&q=80",
//                 desc: "Rich brush strokes and deep color blending — traditional oil art.",
//               },
//               {
//                 name: "Anime",
//                 img: "https://images.unsplash.com/photo-1606112219348-204d7d8b94ee?w=600&q=80",
//                 desc: "Vibrant colors and expressive faces inspired by Japanese animation.",
//               },
//               {
//                 name: "Cyberpunk",
//                 img: "https://images.unsplash.com/photo-1620891549027-65c3b65f3ef5?w=600&q=80",
//                 desc: "Futuristic neon glow and dark city vibes — high-tech sci-fi aesthetic.",
//               },
//               {
//                 name: "Sketch",
//                 img: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=600&q=80",
//                 desc: "Rough pencil outlines and minimal shading — hand-drawn concept style.",
//               },
//               {
//                 name: "3D Render",
//                 img: "https://images.unsplash.com/photo-1622473590921-3b9c19093b1e?w=600&q=80",
//                 desc: "Digital realism with lighting and depth — perfect for futuristic art.",
//               },
//             ].map((style) => (
//               <div
//                 key={style.name}
//                 className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden hover:border-gray-500 hover:shadow-xl transition transform hover:-translate-y-1"
//               >
//                 <img
//                   src={style.img}
//                   alt={style.name}
//                   className="w-full h-48 object-cover"
//                   onError={(e) =>
//                   (e.target.src =
//                     'https://via.placeholder.com/400x300/1e1e1e/FFFFFF?text=Image+Error')
//                   }
//                 />
//                 <div className="p-4">
//                   <h3 className="text-lg font-semibold text-white">{style.name}</h3>
//                   <p className="text-gray-400 text-sm mt-2">{style.desc}</p>
//                   <button
//                     onClick={() => {
//                       setPrompt((prev) =>
//                         prev.trim()
//                           ? `${prev}, ${style.name} style`
//                           : `${style.name} style`
//                       );
//                       setCurrentView("generate"); // Auto-switch to Generate view
//                     }}
//                     className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md transition-colors"
//                   >
//                     Use Style
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// import React, { useState, useEffect, useCallback } from "react";
// import { Loader2, Sparkles, ImageIcon, History, LogOut, X } from "lucide-react";
// import { Download } from "lucide-react";



// export default function Dashboard({ onLogout }) {
//   const [stylesList, setStylesList] = useState([]);
//   const [prompt, setPrompt] = useState("");
//   const [width, setWidth] = useState(512);
//   const [height, setHeight] = useState(512);
//   const [error, setError] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [currentView, setCurrentView] = useState("generate");
//   const [latestImage, setLatestImage] = useState(null);
//   const [imageHistory, setImageHistory] = useState([]);
//   const [user, setUser] = useState(null);
//   const [modalImage, setModalImage] = useState(null); // ✅ for modal
//   const [numImages, setNumImages] = useState(1);

//   // ---------------- AUTH ----------------
//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         const res = await fetch("http://localhost:5001/api/check-auth", { credentials: "include" });
//         if (res.ok) {
//           const data = await res.json();
//           setUser(data.user);
//         } else onLogout();
//       } catch {
//         onLogout();
//       }
//     };
//     checkAuth();
//   }, [onLogout]);

//   const fetchHistory = useCallback(async () => {
//     try {
//       const res = await fetch("http://localhost:5001/api/images", { credentials: "include" });
//       if (!res.ok) {
//         if (res.status === 401) throw new Error("Authorization failed.");
//         throw new Error("Failed to fetch history");
//       }
//       const data = await res.json();
//       setImageHistory(data);
//       setLatestImage(data.length > 0 ? data[0] : null);
//     } catch (err) {
//       if (err.message.includes("Authorization failed")) onLogout();
//     }
//   }, [onLogout]);

//   useEffect(() => { if (user) fetchHistory(); }, [fetchHistory, user]);

//   const handleLogout = async () => {
//     try { await fetch("http://localhost:5001/api/logout", { method: "POST", credentials: "include" }); }
//     finally { localStorage.removeItem("token"); onLogout(); }
//   };

//   // ---------------- VALIDATION ----------------
//   const validateDimensions = () => {
//     if (width % 64 !== 0 || height % 64 !== 0) {
//       setError("⚠️ Width and height must be multiples of 64 (e.g., 256, 512, 1024)");
//       return false;
//     }
//     setError("");
//     return true;
//   };

//   // ---------------- GENERATE IMAGE ----------------
//   const handleGenerate = async (e) => {
//     e.preventDefault();
//     if (!prompt.trim() || !validateDimensions()) return;

//     setIsGenerating(true);
//     try {
//       const res = await fetch("http://localhost:5001/generate", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ prompt, width, height })
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Image generation failed");

//       await fetchHistory(); // refresh history
//     } catch (err) {
//       alert(err.message);
//     }

//     setPrompt("");
//     setIsGenerating(false);
//   };



//   if (!user) {
//     return (
//       <div className="min-h-screen bg-gray-900 flex items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
//         <p className="text-white">Checking authentication...</p>
//       </div>
//     );
//   }

//   // ---------------- RENDER ----------------
//   return (
//     <div className="min-h-screen bg-gray-900">
//       {/* NAVBAR */}
//       <nav className="bg-gray-800 border-b border-gray-700">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-16 items-center">
//           <div className="flex items-center space-x-4">
//             <Sparkles className="h-8 w-8 text-blue-400" />
//             <div>
//               <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
//               <p className="text-xs text-gray-400">Welcome, {user.name}</p>
//             </div>
//           </div>
//           <div className="flex items-center space-x-4">
//             <button onClick={() => setCurrentView("generate")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <ImageIcon className="h-4 w-4" /><span>Generate</span>
//             </button>
//             <button onClick={() => setCurrentView("history")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
//               <History className="h-4 w-4" /><span>History</span>
//             </button>
//             <button
//               onClick={() => setCurrentView("styles")}
//               className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "styles" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
//             >
//               <Sparkles className="h-4 w-4" /><span>Explore Styles</span>
//             </button>
//             <button onClick={handleLogout} className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors">
//               <LogOut className="h-4 w-4" /><span>Logout</span>
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* MAIN */}

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {currentView === "generate" && (
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
//             {/* Left Column - Input Section */}
//             <div className="space-y-6">
//               <form onSubmit={handleGenerate} className="space-y-6">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-300 mb-2">
//                     Describe your image
//                   </label>
//                   <textarea
//                     rows={4}
//                     value={prompt}
//                     onChange={(e) => setPrompt(e.target.value)}
//                     placeholder="A beautiful sunset over mountains..."
//                     className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
//                     disabled={isGenerating}
//                   />
//                   <div className="mt-6">
//                     <h3 className="text-sm font-medium text-gray-300 mb-3">✨ Explore Styles</h3>
//                     <div className="flex overflow-x-auto space-x-4 pb-3 no-scrollbar">
//                       {[
//                         { name: "Watercolor", img: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&q=80" },
//                         { name: "Oil Painting", img: "https://tse4.mm.bing.net/th/id/OIP.RXCajSr4HG1QU9B0QYHmCQHaEJ?cb=12&w=626&h=351&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Anime", img: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/64f94391-de39-45ce-b177-088dabb40b88/dfsnmg8-b3990764-d2ef-4150-b124-e961968218ee.png/v1/fill/w_894,h_894,q_70,strp/anime_style__by_awadhbasha_dfsnmg8-pre.jpg?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTAyNCIsInBhdGgiOiJcL2ZcLzY0Zjk0MzkxLWRlMzktNDVjZS1iMTc3LTA4OGRhYmI0MGI4OFwvZGZzbm1nOC1iMzk5MDc2NC1kMmVmLTQxNTAtYjEyNC1lOTYxOTY4MjE4ZWUucG5nIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.YNFhu6nRTBV8z7eokKG0j_wxXqBWFhJcf3TCpbC6-q0" },
//                         { name: "Cyberpunk", img: "https://as2.ftcdn.net/v2/jpg/05/31/85/03/1000_F_531850373_jliYK76g7CDQW9Rp1odRWMHdf8ozUB7c.jpg" },
//                         { name: "Sketch", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZCZZRJoOGmQqtSoOsXYS5HOLl5ianXbZ8QQ&s" },
//                         { name: "3D Render", img: "https://tse2.mm.bing.net/th/id/OIP.ZtQu2yFSKc5ACfSHmEbxzgHaEJ?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Cartoon", img: "https://tse4.mm.bing.net/th/id/OIP.rkXgw4qb56DhrwnklPd-HQHaH_?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
//                         { name: "Realistic", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80" }
//                       ].map((style) => (
//                         <div
//                           key={style.name}
//                           className="flex-shrink-0 w-36 cursor-pointer transform hover:scale-105 transition duration-200"
//                           onClick={() =>
//                             setPrompt((prev) =>
//                               prev.trim()
//                                 ? `${prev}, ${style.name} style`
//                                 : `${style.name} style`
//                             )
//                           }

//                         >
//                           <div className="w-full h-24 rounded-lg border border-gray-700 overflow-hidden bg-gray-800">
//                             <img
//                               src={style.img}
//                               alt={style.name}
//                               className="w-full h-full object-cover"
//                               onError={(e) => { e.target.src = 'https://via.placeholder.com/150/1e1e1e/FFFFFF?text=Image+Error'; }}
//                             />
//                           </div>
//                           <p className="text-gray-300 text-center text-sm mt-2">{style.name}</p>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Width & Height Inputs */}




//                 {/* Width, Height & Count Inputs */}
//                 <div className="grid grid-cols-3 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">Width (px)</label>
//                     <input
//                       type="number"
//                       min="64"
//                       max="2048"
//                       step="64"
//                       value={width}
//                       onChange={(e) => setWidth(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">Height (px)</label>
//                     <input
//                       type="number"
//                       min="64"
//                       max="2048"
//                       step="64"
//                       value={height}
//                       onChange={(e) => setHeight(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-300 mb-2">No. of Images</label>
//                     <input
//                       type="number"
//                       min="1"
//                       max="5"
//                       value={numImages}
//                       onChange={(e) => setNumImages(Number(e.target.value))}
//                       className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       disabled={isGenerating}
//                     />
//                   </div>
//                 </div>

//                 {error && <p className="text-red-400 text-sm">{error}</p>}

//                 <button
//                   type="submit"
//                   disabled={!prompt.trim() || isGenerating}
//                   className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                 >
//                   {isGenerating ? (
//                     <>
//                       <Loader2 className="h-5 w-5 animate-spin mr-2" /> Generating...
//                     </>
//                   ) : (
//                     <>
//                       <Sparkles className="h-5 w-5 mr-2" /> Generate Image
//                     </>
//                   )}
//                 </button>
//               </form>
//             </div>

//             {/* Right Column - Latest Image */}
//             <div>
//               {latestImage ? (
//                 <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
//                   <h2 className="text-lg font-medium text-white mb-4">
//                     Latest Image
//                   </h2>
//                   <img
//                     src={latestImage.imageUrl}
//                     alt={latestImage.prompt}
//                     width={latestImage.width}
//                     height={latestImage.height}
//                     className="rounded-lg object-contain bg-gray-900 cursor-pointer mx-auto"
//                     onClick={() => setModalImage(latestImage)}
//                   />
//                   <p className="text-gray-300 mt-4 text-sm">{latestImage.prompt}</p>
//                   <p className="text-gray-500 text-xs mt-2">
//                     {new Date(latestImage.createdAt).toLocaleString()}
//                   </p>
//                 </div>
//               ) : (
//                 <div className="h-full flex flex-col justify-center items-center border border-gray-700 bg-gray-800 rounded-lg p-8 text-gray-400">
//                   <ImageIcon className="h-16 w-16 mb-4 text-gray-600" />
//                   <p>No image generated yet</p>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {currentView === "history" && (
//           <div>
//             <div className="flex justify-between items-center mb-6">
//               <h2 className="text-2xl font-bold text-white">Your Image History</h2>
//               <p className="text-gray-400">{imageHistory.length} image{imageHistory.length !== 1 ? "s" : ""} generated</p>
//             </div>

//             {imageHistory.length === 0 ? (
//               <div className="text-center py-12">
//                 <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
//                 <p className="text-gray-400 text-lg">No images generated yet.</p>
//                 <button onClick={() => setCurrentView("generate")} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">Generate Image</button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {imageHistory.map((image) => (
//                   <div key={image.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors">
//                     <img
//                       src={image.imageUrl}
//                       alt={image.prompt}
//                       width={image.width}
//                       height={image.height}
//                       className="object-contain rounded-lg mb-3 bg-gray-900 cursor-pointer"
//                       onClick={() => setModalImage(image)} // ✅ click to open modal
//                     />
//                     <p className="text-gray-300 text-sm truncate">{image.prompt}</p>
//                     <p className="text-gray-500 text-xs mt-2">{new Date(image.createdAt).toLocaleString()}</p>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         {/* ---------------- IMAGE MODAL ---------------- */}
//         {/* ---------------- IMAGE MODAL ---------------- */}
//         {modalImage && (
//           <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
//             <div className="relative max-w-[90%] max-h-[90%]">
//               {/* Close button */}
//               <button
//                 onClick={() => setModalImage(null)}
//                 className="absolute top-3 right-3 bg-black bg-opacity-50 rounded-full p-1 hover:bg-opacity-80 transition"
//               >
//                 <X className="h-6 w-6 text-white" />
//               </button>

//               {/* Image */}
//               <img
//                 src={modalImage.imageUrl}
//                 alt={modalImage.prompt}
//                 className="rounded-lg max-w-full max-h-[80vh] object-contain"
//               />

//               {/* Download button */}
//               <a
//                 href={modalImage.imageUrl}
//                 download={`image_${modalImage.id}.png`}
//                 className="absolute bottom-3 right-3 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-80 transition"
//                 title="Download Image"
//               >
//                 <Download className="h-5 w-5 text-white" />
//               </a>
//             </div>
//           </div>
//         )}

//       </div>
//     </div>
//   );
// }

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
import React, { useState, useEffect, useCallback } from "react";
import { Loader2, Sparkles, ImageIcon, History, LogOut, X } from "lucide-react";
import { Download } from "lucide-react";




export default function Dashboard({ onLogout }) {
  const [stylesList, setStylesList] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentView, setCurrentView] = useState("generate");
  const [latestImage, setLatestImage] = useState(null);
  const [imageHistory, setImageHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [modalImage, setModalImage] = useState(null); // ✅ for modal
  const [numImages, setNumImages] = useState(1);

  const [images, setImages] = useState([]);

  // ---------------- AUTH ----------------
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:5001/api/check-auth", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else onLogout();
      } catch {
        onLogout();
      }
    };
    checkAuth();
  }, [onLogout]);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5001/api/images", { credentials: "include" });
      if (!res.ok) {
        if (res.status === 401) throw new Error("Authorization failed.");
        throw new Error("Failed to fetch history");
      }
      const data = await res.json();
      setImageHistory(data);
      setLatestImage(data.length > 0 ? data[0] : null);
    } catch (err) {
      if (err.message.includes("Authorization failed")) onLogout();
    }
  }, [onLogout]);

  useEffect(() => { if (user) fetchHistory(); }, [fetchHistory, user]);

  const handleLogout = async () => {
    try { await fetch("http://localhost:5001/api/logout", { method: "POST", credentials: "include" }); }
    finally { localStorage.removeItem("token"); onLogout(); }
  };

  // ---------------- VALIDATION ----------------
  const validateDimensions = () => {
    if (width % 64 !== 0 || height % 64 !== 0) {
      setError("⚠️ Width and height must be multiples of 64 (e.g., 256, 512, 1024)");
      return false;
    }
    setError("");
    return true;
  };

  // ---------------- GENERATE IMAGE ----------------
  // const handleGenerate = async () => {
  //   if (!prompt.trim()) return alert("Please enter a prompt!");
  //   if (!validateDimensions()) return; // ✅ ensure width/height are multiples of 64

  //   setIsGenerating(true);
  //   try {
  //     const response = await fetch("http://localhost:5001/generate", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       credentials: "include",
  //       body: JSON.stringify({
  //         prompt,
  //         width: width,   // use correct variable
  //         height: height, // use correct variable
  //         num_images: numImages,
  //       }),
  //     });

  //     const data = await response.json();

  //     if (response.ok) {
  //       // Append new images to current generated images
  //       setImages((prev) => [...data.images, ...prev]);

  //       // ALSO prepend them to the history
  //       setImageHistory((prev) => [...data.images, ...prev]);

  //       // Update latest image
  //       setLatestImage(data.images[0] || null);
  //     }
  //     else {
  //       alert(data.error || "Failed to generate images");
  //     }
  //   } catch (error) {
  //     console.error("Generation failed:", error);
  //   } finally {
  //     setIsGenerating(false);
  //   }
  // };
  const handleGenerate = async () => {
    if (!prompt.trim()) return alert("Please enter a prompt!");
    if (!validateDimensions()) return;

    setIsGenerating(true);
    try {
      const response = await fetch("http://localhost:5001/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          prompt,
          width,
          height,
          num_images: numImages,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // ✅ Replace images with newly generated ones
        setImages(data.images);

        // ✅ Update history (prepend new images)
        setImageHistory((prev) => [...data.images, ...prev]);

        // ✅ Update latest image
        setLatestImage(data.images[0] || null);
      } else {
        alert(data.error || "Failed to generate images");
      }
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };





  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-white">Checking authentication...</p>
      </div>
    );
  }

  // ---------------- RENDER ----------------
  return (
    <div className="min-h-screen bg-gray-900">
      {/* NAVBAR */}
      <nav className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-16 items-center">
          <div className="flex items-center space-x-4">
            <Sparkles className="h-8 w-8 text-blue-400" />
            <div>
              <h1 className="text-xl font-bold text-white">AI Image Generator</h1>
              <p className="text-xs text-gray-400">Welcome, {user.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => setCurrentView("generate")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "generate" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
              <ImageIcon className="h-4 w-4" /><span>Generate</span>
            </button>
            <button onClick={() => setCurrentView("history")} className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "history" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}>
              <History className="h-4 w-4" /><span>History</span>
            </button>
            <button
              onClick={() => setCurrentView("styles")}
              className={`flex items-center space-x-2 px-3 py-2 rounded ${currentView === "styles" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"}`}
            >
              <Sparkles className="h-4 w-4" /><span>Explore Styles</span>
            </button>
            <button onClick={handleLogout} className="flex items-center space-x-2 px-3 py-2 text-gray-400 hover:text-white rounded hover:bg-gray-700 transition-colors">
              <LogOut className="h-4 w-4" /><span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === "generate" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Left Column - Input Section */}
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault(); // 🚫 Prevent page reload
                  handleGenerate();   // ✅ Run image generation smoothly
                }}
                className="space-y-6"
              >

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Describe your image
                  </label>
                  <textarea
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A beautiful sunset over mountains..."
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    disabled={isGenerating}
                  />
                  <div className="mt-6">
                    <h3 className="text-sm font-medium text-gray-300 mb-3">✨ Explore Styles</h3>
                    <div className="flex overflow-x-auto space-x-4 pb-3 no-scrollbar">
                      {[
                        { name: "Watercolor", img: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400&q=80" },
                        { name: "Oil Painting", img: "https://tse4.mm.bing.net/th/id/OIP.RXCajSr4HG1QU9B0QYHmCQHaEJ?cb=12&w=626&h=351&rs=1&pid=ImgDetMain&o=7&rm=3" },
                        ,
                        { name: "Cyberpunk", img: "https://as2.ftcdn.net/v2/jpg/05/31/85/03/1000_F_531850373_jliYK76g7CDQW9Rp1odRWMHdf8ozUB7c.jpg" },
                        { name: "Sketch", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZCZZRJoOGmQqtSoOsXYS5HOLl5ianXbZ8QQ&s" },
                        { name: "3D Render", img: "https://tse2.mm.bing.net/th/id/OIP.ZtQu2yFSKc5ACfSHmEbxzgHaEJ?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
                        { name: "Cartoon", img: "https://tse4.mm.bing.net/th/id/OIP.rkXgw4qb56DhrwnklPd-HQHaH_?cb=12&rs=1&pid=ImgDetMain&o=7&rm=3" },
                        { name: "Realistic", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80" }
                      ].map((style) => (
                        <div
                          key={style.name}
                          className="flex-shrink-0 w-36 cursor-pointer transform hover:scale-105 transition duration-200"
                          onClick={() =>
                            setPrompt((prev) =>
                              prev.trim()
                                ? `${prev}, ${style.name} style`
                                : `${style.name} style`
                            )
                          }

                        >
                          <div className="w-full h-24 rounded-lg border border-gray-700 overflow-hidden bg-gray-800">
                            <img
                              src={style.img}
                              alt={style.name}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = 'https://via.placeholder.com/150/1e1e1e/FFFFFF?text=Image+Error'; }}
                            />
                          </div>
                          <p className="text-gray-300 text-center text-sm mt-2">{style.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Width & Height Inputs */}




                {/* Width, Height & Count Inputs */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Width (px)</label>
                    <input
                      type="number"
                      min="64"
                      max="2048"
                      step="64"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isGenerating}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Height (px)</label>
                    <input
                      type="number"
                      min="64"
                      max="2048"
                      step="64"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isGenerating}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">No. of Images</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={numImages}
                      onChange={(e) => setNumImages(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isGenerating}
                    />
                  </div>
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={!prompt.trim() || isGenerating}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" /> Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" /> Generate Image
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column - Latest Image */}
            <div>
              {images && images.length > 0 ? (
                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <h2 className="text-lg font-medium text-white mb-4">Generated Images</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {images.map((img, index) => (
                      <div
                        key={index}
                        className="rounded-lg bg-gray-900 p-3 hover:scale-[1.02] transition-transform cursor-pointer border border-gray-700"
                        onClick={() => setModalImage(img)}
                      >
                        <img
                          src={img.imageData || img.imageUrl}
                          alt={img.prompt}
                          width={img.width || 512}
                          height={img.height || 512}
                          className="rounded-md object-contain w-full bg-black"
                          style={{ aspectRatio: `${img.width}/${img.height}` }}
                        />

                        <p className="text-gray-300 mt-2 text-sm">{img.prompt}</p>
                        <p className="text-gray-500 text-xs">
                          {new Date(img.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col justify-center items-center border border-gray-700 bg-gray-800 rounded-lg p-8 text-gray-400">
                  <ImageIcon className="h-16 w-16 mb-4 text-gray-600" />
                  <p>No images generated yet</p>
                </div>
              )}
            </div>

          </div>
        )}

        {currentView === "history" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Your Image History</h2>
              <p className="text-gray-400">{imageHistory.length} image{imageHistory.length !== 1 ? "s" : ""} generated</p>
            </div>

            {imageHistory.length === 0 ? (
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No images generated yet.</p>
                <button onClick={() => setCurrentView("generate")} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">Generate Image</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {imageHistory.map((image) => (
                  <div
                    key={image.id}
                    className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors flex flex-col items-center justify-center"
                    style={{ minHeight: "300px" }} // optional: give boxes a consistent height
                  >
                    <div className="flex items-center justify-center w-full h-full mb-3">
                      <img
                        src={image.imageUrl || image.imageData}
                        alt={image.prompt}
                        width={image.width || 512}
                        height={image.height || 512}
                        className="object-contain rounded-lg cursor-pointer max-h-[200px] max-w-full"
                        onClick={() => setModalImage(image)}
                      />
                    </div>

                    <p className="text-gray-300 text-sm truncate text-center">{image.prompt}</p>
                    <p className="text-gray-500 text-xs mt-2">{new Date(image.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>

            )}
          </div>
        )}

        {/* ---------------- IMAGE MODAL ---------------- */}
        {/* ---------------- IMAGE MODAL ---------------- */}
        {modalImage && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
            <div className="relative max-w-[90%] max-h-[90%]">
              {/* Close button */}
              <button
                onClick={() => setModalImage(null)}
                className="absolute top-3 right-3 bg-black bg-opacity-50 rounded-full p-1 hover:bg-opacity-80 transition"
              >
                <X className="h-6 w-6 text-white" />
              </button>

              {/* Image */}
              <img
                src={modalImage.imageUrl || modalImage.imageData}
                alt={modalImage.prompt}
                className="rounded-lg max-w-full max-h-[80vh] object-contain"
              />

              <a
                href={modalImage.imageUrl || modalImage.imageData}
                download={`image_${modalImage.id}.png`}
                className="absolute bottom-3 right-3 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-80 transition"
                title="Download Image"
              >
                <Download className="h-5 w-5 text-white" />
              </a>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}