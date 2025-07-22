import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface UploadState {
  uploading: boolean;
  progress: number;
  success: boolean;
  error: string | null;
}

export default function UploadZone() {
  const [uploadState, setUploadState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    success: false,
    error: null,
  });
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload-clothing', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onMutate: () => {
      setUploadState({
        uploading: true,
        progress: 0,
        success: false,
        error: null,
      });
    },
    onSuccess: (data) => {
      setUploadState({
        uploading: false,
        progress: 100,
        success: true,
        error: null,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/clothing-items'] });
      
      toast({
        title: "Upload Successful!",
        description: `Detected ${data.items.length} clothing item(s) and added to your wardrobe.`,
      });

      // Reset success state after 3 seconds
      setTimeout(() => {
        setUploadState(prev => ({ ...prev, success: false, progress: 0 }));
      }, 3000);
    },
    onError: (error) => {
      setUploadState({
        uploading: false,
        progress: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      });
      
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Simulate progress for better UX
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 10;
        setUploadState(prev => ({ ...prev, progress }));
        if (progress >= 90) {
          clearInterval(progressInterval);
        }
      }, 200);

      uploadMutation.mutate(file);
    }
  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-fashion-gold bg-fashion-gold bg-opacity-5'
            : uploadState.success
            ? 'border-green-500 bg-green-50'
            : uploadState.error
            ? 'border-red-500 bg-red-50'
            : 'border-gray-300 hover:border-fashion-gold'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="mb-4">
          {uploadState.uploading ? (
            <Loader2 className="h-12 w-12 text-fashion-gold mx-auto animate-spin" />
          ) : uploadState.success ? (
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
          ) : uploadState.error ? (
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          ) : (
            <CloudUpload className="h-12 w-12 text-neutral-gray mx-auto" />
          )}
        </div>

        {uploadState.uploading ? (
          <div className="space-y-4">
            <p className="text-lg font-medium text-fashion-black">Processing your photos...</p>
            <p className="text-sm text-neutral-gray">AI is detecting and extracting individual clothing items</p>
            <div className="max-w-xs mx-auto">
              <Progress value={uploadState.progress} className="h-2" />
            </div>
          </div>
        ) : uploadState.success ? (
          <div className="space-y-2">
            <p className="text-lg font-medium text-green-700">Upload Successful!</p>
            <p className="text-sm text-green-600">Clothing items have been added to your wardrobe</p>
          </div>
        ) : uploadState.error ? (
          <div className="space-y-2">
            <p className="text-lg font-medium text-red-700">Upload Failed</p>
            <p className="text-sm text-red-600">{uploadState.error}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-lg font-medium text-fashion-black">
              {isDragActive ? 'Drop your photos here' : 'Drag and drop your photos here'}
            </p>
            <p className="text-sm text-neutral-gray mb-4">or click to browse your files</p>
            <Button 
              type="button"
              className="bg-fashion-gold text-white hover:bg-fashion-gold/90"
            >
              Choose Photos
            </Button>
          </div>
        )}

        {!uploadState.uploading && !uploadState.success && !uploadState.error && (
          <p className="text-xs text-neutral-gray mt-4">
            Supports JPG, PNG files up to 10MB. AI will automatically detect multiple items in each photo.
          </p>
        )}
      </div>
    </div>
  );
}
