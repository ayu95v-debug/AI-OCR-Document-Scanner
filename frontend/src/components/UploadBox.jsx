import { useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FaCloudUploadAlt,
  FaCopy,
  FaDownload,
  FaTrash,
  FaMagic,
} from "react-icons/fa";
import { scanDocument } from "../api/ocrApi";

function UploadBox() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const onDrop = (acceptedFiles) => {
    if (!acceptedFiles.length) return;

    const selected = acceptedFiles[0];

    setFile(selected);

    if (selected.type.startsWith("image")) {
      setPreview(URL.createObjectURL(selected));
    } else {
      setPreview("");
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: false,
  });

  const handleScan = async () => {
    if (!file) {
      alert("Please upload a document.");
      return;
    }

    setLoading(true);

    try {
      const result = await scanDocument(file);
      setText(result.text);
    } catch (err) {
      console.log(err);
      alert("OCR Failed");
    }

    setLoading(false);
  };

  const copyText = () => {
    navigator.clipboard.writeText(text);
    alert("Copied!");
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "ocr_result.txt";

    link.click();
  };

  const clearAll = () => {
    setFile(null);
    setPreview("");
    setText("");
  };

  return (
    <div className="w-full max-w-7xl">

      {/* Upload */}

      <div
        {...getRootProps()}
        className="border-2 border-dashed border-cyan-400 rounded-2xl p-12 text-center bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
      >
        <input {...getInputProps()} />

        <FaCloudUploadAlt className="text-6xl text-cyan-400 mx-auto mb-5" />

        <h2 className="text-3xl font-bold">
          Drag & Drop Document
        </h2>

        <p className="text-slate-300 mt-3">
          PNG • JPG • JPEG • PDF
        </p>

        {file && (
          <p className="mt-5 text-cyan-300">
            {file.name}
          </p>
        )}
      </div>

      {/* Main */}

      <div className="grid lg:grid-cols-2 gap-10 mt-10">

        {/* Preview */}

        <div className="bg-slate-800 rounded-2xl p-6">

          <h2 className="text-2xl font-bold mb-5">
            Image Preview
          </h2>

          <div className="h-96 bg-slate-900 rounded-xl flex justify-center items-center overflow-hidden">

            {preview ? (
              <img
                src={preview}
                alt=""
                className="max-h-full"
              />
            ) : (
              <p className="text-slate-500">
                No Preview
              </p>
            )}

          </div>

        </div>

        {/* OCR */}

        <div className="bg-slate-800 rounded-2xl p-6">

          <h2 className="text-2xl font-bold mb-5">
            OCR Result
          </h2>

          <textarea
            readOnly
            value={text}
            className="w-full h-96 bg-slate-900 rounded-xl p-4 resize-none"
          />

        </div>

      </div>

      {/* Buttons */}

      <div className="flex flex-wrap gap-5 justify-center mt-10">

        <button
          onClick={handleScan}
          className="bg-cyan-500 hover:bg-cyan-600 px-8 py-3 rounded-xl flex items-center gap-3"
        >
          <FaMagic />
          {loading ? "Scanning..." : "Scan Document"}
        </button>

        <button
          onClick={copyText}
          className="bg-green-500 hover:bg-green-600 px-8 py-3 rounded-xl flex items-center gap-3"
        >
          <FaCopy />
          Copy
        </button>

        <button
          onClick={download}
          className="bg-orange-500 hover:bg-orange-600 px-8 py-3 rounded-xl flex items-center gap-3"
        >
          <FaDownload />
          Download
        </button>

        <button
          onClick={clearAll}
          className="bg-red-500 hover:bg-red-600 px-8 py-3 rounded-xl flex items-center gap-3"
        >
          <FaTrash />
          Clear
        </button>

      </div>

    </div>
  );
}

export default UploadBox;