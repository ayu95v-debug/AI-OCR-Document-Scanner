import UploadBox from "../components/UploadBox";

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">

      <div className="text-center py-14">

        <h1 className="text-6xl font-bold">

          AI OCR

          <span className="text-cyan-400">
            {" "}Document Scanner
          </span>

        </h1>

        <p className="mt-5 text-xl text-slate-300">

          Scan Images • PDFs • Receipts • Invoices • Notes

        </p>

      </div>

      <div className="px-10 pb-20">

        <UploadBox />

      </div>

    </div>
  );
}

export default Home;