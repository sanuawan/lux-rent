// import { collection, addDoc } from "firebase/firestore";
// import { db } from "../firebase";
// import propertiesData from "../data/propertiesData.json";
// const uploadProperties = async () => {
//   try {
//     for (let property of propertiesData) {
//       await addDoc(collection(db, "properties"), property);
//       console.log(`Uploaded: ${property.title}`);
//     }
//     console.log("All Properties uploaded successfully!");
//   } catch (error) {
//     console.error("Error uploading Properties: ", error);
//   }
// };

// uploadProperties();