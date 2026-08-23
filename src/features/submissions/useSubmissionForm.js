import { useState } from 'react';
import { createSubmission, uploadImage } from '../catalog/api';

const initialForm = {
  productName: '',
  tagline: '',
  website: '',
  category: '',
  description: '',
  makers: '',
  topics: '',
  logoUrl: '',
  screenshots: [],
};

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const maxImageSize = 5 * 1024 * 1024;

function validateImage(file) {
  if (!allowedImageTypes.includes(file.type)) {
    throw new Error('Use JPG, PNG, WebP, or GIF images.');
  }

  if (file.size > maxImageSize) {
    throw new Error('Each image must be smaller than 5 MB.');
  }
}

function normalizeWebsite(value) {
  const trimmed = value.trim();

  if (!trimmed) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

export function useSubmissionForm(defaultCategory, onSubmitted) {
  const [form, setForm] = useState({
    ...initialForm,
    category: defaultCategory || initialForm.category,
  });
  const [state, setState] = useState({
    error: null,
    isSubmitting: false,
    isSuccess: false,
    isUploading: false,
  });

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function uploadLogo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setState((current) => ({ ...current, error: null, isUploading: true }));

    try {
      validateImage(file);
      const asset = await uploadImage(file);
      setForm((current) => ({ ...current, logoUrl: asset.url }));
      setState((current) => ({ ...current, isUploading: false }));
    } catch (error) {
      setState((current) => ({ ...current, error: error.message, isUploading: false }));
    }
  }

  async function uploadScreenshots(event) {
    const availableSlots = 4 - form.screenshots.length;
    const files = Array.from(event.target.files || []).slice(0, availableSlots);
    event.target.value = '';
    if (files.length === 0) return;

    setState((current) => ({ ...current, error: null, isUploading: true }));

    try {
      files.forEach(validateImage);
      const assets = await Promise.all(files.map(uploadImage));
      setForm((current) => ({
        ...current,
        screenshots: [...current.screenshots, ...assets.map((asset) => asset.url)].slice(0, 4),
      }));
      setState((current) => ({ ...current, isUploading: false }));
    } catch (error) {
      setState((current) => ({ ...current, error: error.message, isUploading: false }));
    }
  }

  function removeLogo() {
    setForm((current) => ({ ...current, logoUrl: '' }));
  }

  function removeScreenshot(url) {
    setForm((current) => ({
      ...current,
      screenshots: current.screenshots.filter((screenshot) => screenshot !== url),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setState({
      error: null,
      isSubmitting: true,
      isSuccess: false,
      isUploading: false,
    });

    try {
      await createSubmission({
        ...form,
        website: normalizeWebsite(form.website),
      });
      setForm({
        ...initialForm,
        category: defaultCategory || initialForm.category,
      });
      setState({
        error: null,
        isSubmitting: false,
        isSuccess: true,
        isUploading: false,
      });
      onSubmitted?.();
    } catch (error) {
      setState({
        error: error.message || 'Submission failed. Please try again.',
        isSubmitting: false,
        isSuccess: false,
        isUploading: false,
      });
    }
  }

  return {
    form,
    error: state.error,
    isSubmitting: state.isSubmitting,
    isUploading: state.isUploading,
    isSuccess: state.isSuccess,
    submit,
    updateField,
    uploadLogo,
    uploadScreenshots,
    removeLogo,
    removeScreenshot,
  };
}
