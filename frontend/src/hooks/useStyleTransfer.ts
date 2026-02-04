import { useMutation } from "@tanstack/react-query";
import { applyStyleTransfer, uploadImage } from "../api/client";
import type { StyleTransferRequest, StyleTransferResponse } from "../types";

export const useStyleTransfer = () => {
  return useMutation<StyleTransferResponse, Error, StyleTransferRequest>({
    mutationFn: async (payload) => {
      // First upload the image
      const uploadResult = await uploadImage(payload.image);

      // Then apply style transfer
      const result = await applyStyleTransfer({
        image_path: uploadResult.file,
        style_name: payload.style,
        strength: payload.strength,
        guidance_scale: payload.guidance_scale,
        steps: payload.steps,
      });

      return {
        output: result.output,
        processing_time: result.processing_time,
        style_name: result.style_name,
        original_image: result.original_image,
      };
    },
    onSuccess: (data) => {
      console.log("Style transfer successful:", data);
    },
    onError: (error) => {
      console.error("Style transfer failed:", error);
    },
  });
};
