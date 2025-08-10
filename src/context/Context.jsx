import { createContext, useState } from "react";
import runChat from "../config/gemini";

export const Context = createContext();

const ContextProvider = (props) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompts, setPrevPrompts] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");

  const delayPara = (index,nextWord) => {
    setTimeout(function () {
      setResultData(prev=>prev+nextWord);
    }, 75*index)
  }
const newChat = () => {
  setLoading(false)
  setShowResult(false)

}

  const onSent = async (prompt) => {

    setPrevPrompts(prev=>[...prev,input])

  let response;
    if(prompt !== undefined){
        response = await runChat(prompt);
        setRecentPrompt(prompt)
    } else{
      setPrevPrompts(prev=>[...prev,input])
      setRecentPrompt(input)
      response = await runChat(input)
    }

//     let response;
// if (prompt) {
//   response = await runChat(prompt);
//   setRecentPrompt(prompt);
// } else if (input) {
//   setPrevPrompts((prev) => [...prev, input]);
//   setRecentPrompt(input);
//   response = await runChat(input);
// } else {
//   console.error("Both prompt and input are undefined.");
//   return; // Exit early if neither prompt nor input is valid
// }


    try {
      setLoading(true);
      setShowResult(true);

      const response = await runChat(input); // Call runChat
      let responseArray = response.split("**");
      let newResponse = ""; // Initialize newResponse as an empty string

      for (let i = 0; i < responseArray.length; i++) {
        if (i === 0 || i % 2 !== 1) {
          newResponse += responseArray[i];
        } else {
          newResponse += "<b>" + responseArray[i]+"</b>";
        }
      }
      // let newResponse2 = newResponse.split("*").join("<br>");
      // setResultData(newResponse2);

      let newResponse2 = typeof newResponse === "string" ? newResponse.split("*").join("<br>") : "";
      let newResponseArray = newResponse2.split(" ");
      for(let i = 0; i<newResponseArray.length; i++){
          const nextWord = newResponseArray[i];
          delayPara(i,nextWord+" ")
      }
      //setResultData(newResponse2);
      

      

      console.log("Response from runChat:", response);

      if (response) {
        setResultData(newResponse); // Update with formatted response
      } else {
        setResultData("No response received. Please try again.");
      }
    } catch (error) {
      console.error("Error in onSent:", error.message);
      setResultData("An error occurred while fetching the response. Please try again.");
    } finally {
      setLoading(false);
      setInput(""); // Clear input
    }
  };
  

  const contextValue = {
    prevPrompts,
    setPrevPrompts,
    onSent,
    setRecentPrompt,
    recentPrompt,
    showResult,
    loading,
    resultData,
    input,
    setInput,
    newChat
  };

  return (
    <Context.Provider value={contextValue}>
      {props.children}
    </Context.Provider>
  );
};

export default ContextProvider;
