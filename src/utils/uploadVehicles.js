// // src/utils/uploadVehicles.js
// import { collection, addDoc } from "firebase/firestore";
// import { db } from "../firebase";
// import vehiclesData from "../data/vehiclesData.json"; // aapki JSON file

// const uploadVehicles = async () => {
//   try {
//     for (let vehicle of vehiclesData) {
//       await addDoc(collection(db, "vehicles"), vehicle);
//       console.log(`Uploaded: ${vehicle.title}`);
//     }
//     console.log("All vehicles uploaded successfully!");
//   } catch (error) {
//     console.error("Error uploading vehicles: ", error);
//   }
// };

// uploadVehicles();


// https://i.ibb.co/TqLHwWsG/wooden-lodge-lake.jpg
