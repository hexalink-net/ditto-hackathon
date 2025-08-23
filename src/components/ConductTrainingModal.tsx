"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { getEmployees, getFileUrl } from "@/lib/supabase/server";
import { uploadFile } from "@/lib/upload";
import { BucketNameUpload } from "@/constants/bucket";

interface EmployeeData {
  id: string;
  fullName: string;
  email: string;
  position: string;
  transcript: string | null;
  createdAt: string;
}

interface ConductTrainingModalProps {
  isOpen: boolean;
  trainingId: string;
  trainingTitle: string;
  onClose: () => void;
}

export default function ConductTrainingModal({ isOpen, trainingId, trainingTitle, onClose }: ConductTrainingModalProps) {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchEmployees();
    }
  }, [isOpen, trainingId]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const { data, error } = await getEmployees(trainingId);
      
      if (error) {
        console.error("Error fetching employees:", error);
        return;
      }

      // Only show employees who haven't been trained yet
      const pendingEmployees = (data || []).filter(employee => !employee.transcript);
      setEmployees(pendingEmployees);
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSelect = (employeeId: string) => {
    setSelectedEmployee(employeeId);
    setShowDropdown(true);
    setSelectedMethod(null);
    setUploadedFile(null);
  };

  const handleMethodSelect = async (method: string, employeeName: string) => {
    setSelectedMethod(method);
    if (method === "ai") {
      if (!selectedEmployee) return;
      
      setAiLoading(true);
      try {
        // Open AI training page in new tab
        const aiTrainingUrl = `/trainings/${trainingId}/aitraining?employeeId=${selectedEmployee}&trainingTitle=${trainingTitle}&employeeName=${employeeName}&trainingId=${trainingId}`;
        window.open(aiTrainingUrl, '_blank');

        // Close the modal
        handleClose();
      } catch (error) {
        console.error('Error starting AI training:', error);
        alert('Failed to start AI training. Please try again.');
      } finally {
        setAiLoading(false);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check if file is mp3 or mp4
      const allowedTypes = ['audio/mp3', 'audio/mpeg', 'video/mp4'];
      if (allowedTypes.includes(file.type)) {
        setUploadedFile(file);
      } else {
        alert('Please upload only MP3 or MP4 files.');
        event.target.value = '';
      }
    }
  };

  const handleSubmit = async () => {
    if (!selectedEmployee || !uploadedFile) {
      alert('Please select an employee and upload a file.');
      return;
    }

    setUploading(true);
    try {
      const dateTime = new Date().toISOString();
      const fileName = `${dateTime}-${selectedEmployee}`;
      await uploadFile(uploadedFile, fileName, uploadedFile.size);

      //get url and send to AI transcript
      const data = await getFileUrl(fileName, BucketNameUpload);
      
      alert(`Training file uploaded successfully! ${data.publicUrl}`);
      handleClose();
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedEmployee(null);
    setShowDropdown(false);
    setSelectedMethod(null);
    setUploadedFile(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      ></div>
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Conduct Training
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-gray-500 dark:text-gray-400">Loading employees...</p>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                No employees available for training.
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                All employees have either completed their training or no employees have been added yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                Select an employee to train:
              </h3>
              
              {/* Employees List */}
              <div className="space-y-3">
                {employees.map((employee) => (
                  <div key={employee.id}>
                    <button
                      onClick={() => handleEmployeeSelect(employee.id)}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                        selectedEmployee === employee.id
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center mr-3">
                          <svg
                            className="w-6 h-6 text-gray-400 dark:text-gray-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">
                            {employee.fullName}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {employee.email}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {employee.position}
                          </p>
                        </div>
                      </div>
                    </button>

                    {/* Dropdown for selected employee */}
                    {selectedEmployee === employee.id && showDropdown && (
                      <div className="mt-3 ml-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                          Choose training method:
                        </p>
                        
                        <div className="space-y-3">
                          {/* AI Assistant Option */}
                          <button
                            onClick={() => handleMethodSelect("ai", employee.fullName)}
                            disabled={aiLoading}
                            className={`w-full text-left p-3 rounded border-2 transition-all ${
                              aiLoading
                                ? "border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-600 cursor-not-allowed opacity-50"
                                : selectedMethod === "ai"
                                ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                                : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                  Use AI Assistant
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {aiLoading ? "Starting AI training..." : "Conduct training with AI"}
                                </p>
                              </div>
                              {aiLoading ? (
                                <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              )}
                            </div>
                          </button>

                          {/* Upload Video Option */}
                          <button
                            onClick={() => handleMethodSelect("upload", employee.fullName)}
                            className={`w-full text-left p-3 rounded border-2 transition-all ${
                              selectedMethod === "upload"
                                ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                                : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                  Upload Training Video/Audio
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  Upload MP4 video or MP3 audio file
                                </p>
                              </div>
                              <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                              </svg>
                            </div>
                          </button>

                          {/* File Upload Section */}
                          {selectedMethod === "upload" && (
                            <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Upload Training File
                              </label>
                              
                              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg dark:border-gray-600">
                                <div className="space-y-1 text-center">
                                  <svg
                                    className="mx-auto h-12 w-12 text-gray-400"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 48 48"
                                  >
                                    <path
                                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                      strokeWidth={2}
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <div className="flex text-sm text-gray-600 dark:text-gray-400">
                                    <label className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-purple-600 hover:text-purple-500 focus-within:outline-none">
                                      <span>Upload a file</span>
                                      <input
                                        type="file"
                                        className="sr-only"
                                        accept=".mp4,.mp3,audio/mpeg,video/mp4"
                                        onChange={handleFileUpload}
                                      />
                                    </label>
                                    <p className="pl-1">or drag and drop</p>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    MP4 or MP3 files only
                                  </p>
                                </div>
                              </div>

                              {uploadedFile && (
                                <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded">
                                  <p className="text-sm text-green-800 dark:text-green-400">
                                    ✓ File selected: {uploadedFile.name}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              {selectedMethod === "upload" && uploadedFile && (
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    variant="outline"
                    onClick={handleClose}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={uploading}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {uploading ? "Processing..." : "Process Training"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
