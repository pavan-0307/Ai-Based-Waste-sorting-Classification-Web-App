import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, RotateCcw, Check, Recycle, Trash2, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ClassificationResult {
  category: string;
  confidence: number;
  material: string;
  disposal: string;
  instructions: string[];
  nearbyCenter?: string;
}

const Classification: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [pendingStream, setPendingStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Attach the camera stream once the video element is rendered
  useEffect(() => {
    if (isCameraOpen && pendingStream && videoRef.current) {
      videoRef.current.srcObject = pendingStream;
      setPendingStream(null);
    }
  }, [isCameraOpen, pendingStream]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Set isCameraOpen first so the <video> element renders,
      // then store the stream so the useEffect can attach it
      setIsCameraOpen(true);
      setPendingStream(stream);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure you have granted permission.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOpen(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        setSelectedImage(imageDataUrl);
        setResult(null);
        stopCamera();
      }
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClassify = async () => {
    if (!selectedImage) return;

    setIsClassifying(true);

    const file = fileInputRef.current?.files?.[0];
    // If image was captured from camera, we need to convert data URL to blob/file
    let uploadFile = file;

    if (!uploadFile && selectedImage.startsWith('data:')) {
      const fetchRes = await fetch(selectedImage);
      const blob = await fetchRes.blob();
      uploadFile = new File([blob], "captured_image.jpg", { type: "image/jpeg" });
    }

    if (!uploadFile) {
      setIsClassifying(false);
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);

    // Attach user_id so history is per-user
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        formData.append('user_id', user.id);
      }
    } catch (_) { }

    try {
      const response = await fetch('http://localhost:5000/api/classify', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
      } else {
        alert(data.error || 'Classification failed');
      }
    } catch (err) {
      alert('An error occurred. Please try again.');
    } finally {
      setIsClassifying(false);
    }
  };

  const resetClassification = () => {
    setSelectedImage(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getCategoryIcon = (category: string) => {
    if (category.toLowerCase().includes('recyclable') || category.toLowerCase().includes('plastic') || category.toLowerCase().includes('glass') || category.toLowerCase().includes('metal') || category.toLowerCase().includes('paper') || category.toLowerCase().includes('cardboard')) {
      return <Recycle className="h-6 w-6 text-green-600" />;
    }
    return <Trash2 className="h-6 w-6 text-gray-600" />;
  };

  const getCategoryColor = (category: string) => {
    if (category.toLowerCase().includes('recyclable') || category.toLowerCase().includes('plastic') || category.toLowerCase().includes('glass') || category.toLowerCase().includes('metal') || category.toLowerCase().includes('paper') || category.toLowerCase().includes('cardboard')) {
      return 'bg-green-50 text-green-800 border-green-200';
    }
    return 'bg-gray-50 text-gray-800 border-gray-200';
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            AI Waste Classification
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload an image of your waste item and let our advanced AI identify the material type and provide proper disposal instructions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Upload Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Image</h2>

              {isCameraOpen ? (
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-black">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                    <canvas ref={canvasRef} className="hidden" />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={captureImage}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Capture
                    </button>
                    <button
                      onClick={stopCamera}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : !selectedImage ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-emerald-500 transition-colors">
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                      <Camera className="h-8 w-8 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        Take a photo or upload an image
                      </p>
                      <p className="text-gray-600">
                        PNG, JPG up to 10MB
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Choose File
                      </button>
                      <button
                        onClick={startCamera}
                        className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Use Camera
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={selectedImage}
                      alt="Selected waste item"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      onClick={resetClassification}
                      className="absolute top-2 right-2 bg-white hover:bg-gray-100 p-2 rounded-full shadow-lg transition-colors"
                    >
                      <RotateCcw className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>

                  {!result && (
                    <button
                      onClick={handleClassify}
                      disabled={isClassifying}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      {isClassifying ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Camera className="h-5 w-5 mr-2" />
                          Classify Waste
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {result ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Classification Result</h2>
                  <div className="flex items-center space-x-2 text-green-600">
                    <Check className="h-5 w-5" />
                    <span className="font-medium">{result.confidence}% confident</span>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Category */}
                  <div className={`p-4 rounded-lg border-2 ${getCategoryColor(result.category)}`}>
                    <div className="flex items-center space-x-3">
                      {getCategoryIcon(result.category)}
                      <div>
                        <h3 className="font-semibold text-lg">{result.category}</h3>
                        <p className="text-sm opacity-80">{result.material}</p>
                      </div>
                    </div>
                  </div>

                  {/* Disposal Method */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Disposal Method</h4>
                    <p className="text-emerald-600 font-medium text-lg">{result.disposal}</p>
                  </div>

                  {/* Instructions */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Step-by-step Instructions</h4>
                    <ol className="space-y-2">
                      {result.instructions.map((instruction, index) => (
                        <li key={index} className="flex items-start space-x-3">
                          <span className="bg-emerald-100 text-emerald-600 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{instruction}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Nearby Center */}
                  {result.nearbyCenter && (
                    <div
                      onClick={() => navigate('/maps')}
                      className="bg-blue-50 border border-blue-200 p-4 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <MapPin className="h-5 w-5 text-blue-600" />
                        <h4 className="font-semibold text-blue-800">Recommended Facility</h4>
                      </div>
                      <p className="text-blue-700">{result.nearbyCenter}</p>
                      <p className="text-blue-500 text-sm mt-1 font-medium">Click to view nearby disposal centers →</p>
                    </div>
                  )}

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={resetClassification}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                    >
                      Classify Another
                    </button>
                    <button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
                      Save Result
                    </button>
                  </div>

                  {/* Feedback Section */}
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 mb-3">
                      Was this classification helpful?
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                          👍 Yes
                        </button>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                          👎 No
                        </button>
                      </div>
                      <a
                        href="/feedback"
                        className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                      >
                        Provide Detailed Feedback
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Camera className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Ready for Classification
                  </h3>
                  <p className="text-gray-600">
                    Upload an image to see AI-powered classification results and disposal instructions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Classification;