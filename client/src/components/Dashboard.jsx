import React, { useCallback, useState, useEffect, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Image as ImageIcon } from "lucide-react";
import Navbar from "./Navbar";
import Tesseract from "tesseract.js";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const Dashboard = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  const [extracting, setExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [extractedOk, setExtractedOk] = useState(false);

  const [progress, setProgress] = useState(null);

  const [summaryLength, setSummaryLength] = useState("short");
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState("");

  const summaryRef = useRef(null);
  const summaryOptionsRef = useRef(null);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      const previewUrl = URL.createObjectURL(selectedFile);

      setFile(selectedFile);
      setFilePreview(previewUrl);
      setExtractedText("");
      setExtractedOk(false);
      setSummary("");
      setProgress(null);

      extractText(selectedFile, previewUrl).catch((err) =>
        console.error("Extraction failed:", err)
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  useEffect(() => {
    fetch(
      "https://document-summary-assistant-dia1.onrender.com/api/check-auth",
      {
        method: "GET",
        credentials: "include",
      }
    )
      .then((res) => res.json())
      .then((data) => setLoggedIn(data.loggedIn))
      .catch((err) => console.error("Auth check failed:", err));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".png", ".jpg", ".jpeg"],
    },
    multiple: false,
    disabled: !loggedIn,
  });

  // runOCR optionally suppresses inner logging; if suppressInnerProgress=true,
  // it will NOT update progress via Tesseract logger (we'll manage overall progress externally).
  const runOCR = async (imageSrc, suppressInnerProgress = false) => {
    return new Promise(async (resolve, reject) => {
      try {
        await Tesseract.recognize(imageSrc, "eng", {
          logger: (m) => {
            if (!suppressInnerProgress) {
              if (m.status === "recognizing text") {
                setProgress(Math.round(m.progress * 100));
              }
            }
          },
        })
          .then((result) => {
            if (!suppressInnerProgress) setProgress(100);
            resolve(result.data?.text || "");
          })
          .catch((err) => reject(err));
      } catch (err) {
        reject(err);
      }
    });
  };

  // Core extraction function: extracts text from PDF or image.
  // For PDFs it shows overall progress as pagesCompleted/totalPages * 100.
  const extractText = async (fileParam, previewUrl) => {
    if (!fileParam) return;
    setExtracting(true);
    setExtractedOk(false);
    setExtractedText("");
    setSummary("");
    setProgress(0);

    try {
      if (fileParam.type === "application/pdf") {
        const arrayBuffer = await fileParam.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const totalPages = pdf.numPages || 1;
        let textAccum = "";

        setProgress(0);

        for (let i = 1; i <= totalPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();

          if (content && content.items && content.items.length > 0) {
            const strings = content.items.map((item) => item.str || "");
            textAccum += strings.join(" ") + "\n\n";
          } else {
            const viewport = page.getViewport({ scale: 2 });
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            await page.render({ canvasContext: ctx, viewport }).promise;
            const dataUrl = canvas.toDataURL();
            const ocrText = await runOCR(dataUrl, true);
            textAccum += ocrText + "\n\n";
          }

          const pct = Math.round((i / totalPages) * 100);
          setProgress(pct);
        }

        const finalText = textAccum.trim();
        setExtractedText(finalText);
        setExtractedOk(Boolean(finalText && !finalText.startsWith("❌")));
        setProgress(100);
      } else if (fileParam.type.startsWith("image/")) {
        setProgress(0);
        const imageSrc = previewUrl || URL.createObjectURL(fileParam);
        const ocrText = await runOCR(imageSrc, false);
        setExtractedText(ocrText);
        setExtractedOk(Boolean(ocrText && !ocrText.startsWith("❌")));
        setProgress(100);
      } else {
        setExtractedText("❌ Error: Unsupported file type.");
        setExtractedOk(false);
        setProgress(null);
      }
    } catch (err) {
      console.error("Text extraction failed", err);
      setExtractedText("❌ Error: Could not extract text.");
      setExtractedOk(false);
      setProgress(null);
    } finally {
      // short delay so UI can display 100% briefly
      setTimeout(() => setProgress(null), 600);
      setExtracting(false);
    }
  };

  // Send extracted text + summary length to backend
  const handleSummarize = async () => {
    if (!extractedText || !extractedOk) return;
    setSummarizing(true);
    setSummary("");
    try {
      const res = await fetch(
        "https://document-summary-assistant-dia1.onrender.com/api/dashboard/summarize",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: extractedText, length: summaryLength }),
        }
      );
      if (!res.ok) throw new Error("Summarization failed");
      const data = await res.json();
      setSummary(data.summary || JSON.stringify(data));
    } catch (err) {
      console.error("Summarization error", err);
      setSummary("❌ Error: Could not summarize text.");
    } finally {
      setSummarizing(false);
    }
  };

  // Scroll summary into view when it appears
  useEffect(() => {
    if (summary && summaryRef.current) {
      // small timeout to allow layout to settle
      setTimeout(() => {
        summaryRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        try {
          summaryRef.current.focus({ preventScroll: true });
        } catch (e) {}
      }, 120);
    }
  }, [summary]);
  // Scroll summary options into view when extraction completes
  useEffect(() => {
    if (extractedOk && summaryOptionsRef.current) {
      setTimeout(() => {
        summaryOptionsRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
    }
  }, [extractedOk]);

  return (
    <>
      <Navbar />
      <div className="min-h-[92vh] bg-gray-900 text-gray-200 flex flex-col items-center justify-start p-6">
        <h1 className="text-3xl font-bold mt-6 mb-6">
          📄 Document Summary Assistant
        </h1>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`w-full max-w-2xl border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition ${
            isDragActive
              ? "border-blue-400 bg-gray-800"
              : "border-gray-600 bg-gray-850"
          } ${!loggedIn ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mb-3 text-blue-400" />
          {!loggedIn ? (
            <p className="text-lg text-red-400">⚠ Please log in to upload</p>
          ) : isDragActive ? (
            <p className="text-lg">Drop your file here...</p>
          ) : (
            <p className="text-lg text-gray-400">
              Drag & drop PDF or Image here, or{" "}
              <span className="text-blue-400">click to select</span>
            </p>
          )}
        </div>

        {file && (
          <div className="mt-6 flex flex-col items-center w-full max-w-2xl">
            <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-xl w-full">
              {file.type === "application/pdf" ? (
                <FileText className="w-5 h-5 text-red-400" />
              ) : (
                <ImageIcon className="w-5 h-5 text-green-400" />
              )}
              <span className="text-sm break-all">{file.name}</span>
              <div className="ml-auto text-sm text-gray-400">
                {extracting
                  ? "Extracting..."
                  : extractedOk
                  ? "Ready"
                  : "Pending"}
              </div>
            </div>

            <div className="mt-4 w-full h-80 bg-gray-800 rounded-xl overflow-hidden flex justify-center items-center">
              {file.type === "application/pdf" ? (
                <embed
                  src={filePreview}
                  type="application/pdf"
                  width="100%"
                  height="100%"
                />
              ) : (
                <img
                  src={filePreview}
                  alt="Preview"
                  className="max-h-full rounded-lg"
                />
              )}
            </div>
          </div>
        )}

        {/* Overall extraction progress (single progress for whole pdf or image) */}
        {progress !== null && (
          <div className="mt-4 w-full max-w-2xl bg-gray-800 p-4 rounded-xl">
            <div className="flex justify-between items-center mb-2 text-sm text-gray-300">
              <span>Extracting text</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded">
              <div
                className="h-2 bg-blue-500 rounded transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {extractedOk && (
          <div
            ref={summaryOptionsRef}
            className="mt-8 w-full max-w-3xl bg-gray-800 p-4 rounded-xl shadow-md"
          >
            <h2 className="text-xl font-semibold mb-3">Generate Summary</h2>

            {/* Summary Options */}
            <div className="flex gap-6 mb-4">
              {["short", "medium", "long"].map((len) => (
                <label
                  key={len}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="summaryLength"
                    value={len}
                    checked={summaryLength === len}
                    onChange={(e) => setSummaryLength(e.target.value)}
                  />
                  <span className="ml-1">
                    {len.charAt(0).toUpperCase() + len.slice(1)}
                  </span>
                </label>
              ))}
            </div>

            <button
              onClick={handleSummarize}
              disabled={summarizing}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-xl text-white font-semibold shadow-md disabled:opacity-50"
            >
              {summarizing ? "Summarizing..." : "Generate Summary"}
            </button>
          </div>
        )}

        {/* Show summary once returned */}
        {summary && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            className="mt-8 w-full max-w-3xl bg-gray-800 p-4 rounded-xl shadow-md"
          >
            <h2 className="text-xl font-semibold mb-2">
              ✨ Summary ({summaryLength})
            </h2>
            <p className="text-gray-300 text-sm whitespace-pre-wrap">
              {summary}
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;
