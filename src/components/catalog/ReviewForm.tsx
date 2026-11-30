/**
 * src/components/catalog/ReviewForm.tsx
 * Komponen Reusable #5: Formulir ulasan & catatan pribadi menggunakan
 * Controlled Components (Form State) dengan validasi wajib isi, panjang karakter
 * minimal (>= 10 karakter), dan rentang rating (1 - 10).
 */

import React, { useState } from 'react';
import { ReviewFormValues } from '../../types/catalog';

export interface ReviewFormProps {
  targetTitle: string;
  onSubmitReview: (values: ReviewFormValues) => void;
}

interface FormErrors {
  reviewerName?: string;
  rating?: string;
  comment?: string;
}

export default function ReviewForm({
  targetTitle,
  onSubmitReview,
}: ReviewFormProps) {
  /* Form State (Controlled Components) */
  const [reviewerName, setReviewerName] = useState<string>(
    'Ziyadul Quwwah Ahmad Yasin'
  );
  const [rating, setRating] = useState<string>('9');
  const [comment, setComment] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    const trimmedName = reviewerName.trim();
    const trimmedComment = comment.trim();
    const numericRating = Number(rating);

    if (!trimmedName) {
      nextErrors.reviewerName = 'Nama pengulas wajib diisi.';
    } else if (trimmedName.length < 3) {
      nextErrors.reviewerName = 'Nama pengulas minimal terdiri dari 3 karakter.';
    }

    if (!rating || Number.isNaN(numericRating)) {
      nextErrors.rating = 'Rating wajib diisi berupa angka.';
    } else if (numericRating < 1 || numericRating > 10) {
      nextErrors.rating = 'Nilai rating harus berada di antara 1 hingga 10.';
    }

    if (!trimmedComment) {
      nextErrors.comment = 'Catatan atau ulasan wajib diisi.';
    } else if (trimmedComment.length < 10) {
      nextErrors.comment = `Catatan terlalu singkat (minimal 10 karakter, saat ini ${trimmedComment.length} karakter).`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setSuccessMessage(null);

    if (!validate()) {
      return;
    }

    onSubmitReview({
      reviewerName: reviewerName.trim(),
      rating: Number(rating),
      comment: comment.trim(),
    });

    setComment('');
    setErrors({});
    setSuccessMessage(`Ulasan untuk "${targetTitle}" berhasil disimpan!`);
  };

  return (
    <form className="catalog-review-form" onSubmit={handleSubmit} noValidate>
      <h3 className="catalog-review-form__title">
        Tulis Catatan / Ulasan untuk &ldquo;{targetTitle}&rdquo;
      </h3>

      {successMessage && (
        <div className="catalog-review-form__success" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Tutup pesan sukses"
          >
            ✕
          </button>
        </div>
      )}

      <div className="catalog-review-form__row">
        <div className="catalog-review-form__field">
          <label htmlFor="review-name">Nama Pengulas *</label>
          <input
            id="review-name"
            type="text"
            value={reviewerName}
            onChange={(e) => {
              setReviewerName(e.target.value);
              if (errors.reviewerName) {
                setErrors((prev) => ({ ...prev, reviewerName: undefined }));
              }
            }}
            placeholder="Masukkan nama Anda"
            aria-invalid={Boolean(errors.reviewerName)}
          />
          {errors.reviewerName && (
            <span className="catalog-review-form__error" role="alert">
              {errors.reviewerName}
            </span>
          )}
        </div>

        <div className="catalog-review-form__field catalog-review-form__field--rating">
          <label htmlFor="review-rating">Rating (1 – 10) *</label>
          <input
            id="review-rating"
            type="number"
            min={1}
            max={10}
            step={1}
            value={rating}
            onChange={(e) => {
              setRating(e.target.value);
              if (errors.rating) {
                setErrors((prev) => ({ ...prev, rating: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.rating)}
          />
          {errors.rating && (
            <span className="catalog-review-form__error" role="alert">
              {errors.rating}
            </span>
          )}
        </div>
      </div>

      <div className="catalog-review-form__field">
        <label htmlFor="review-comment">
          Catatan / Ulasan Pribadi (Minimal 10 Karakter) *
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            if (errors.comment) {
              setErrors((prev) => ({ ...prev, comment: undefined }));
            }
          }}
          placeholder="Tuliskan pendapat, kutipan favorit, atau catatan analisis Anda mengenai karya ini..."
          aria-invalid={Boolean(errors.comment)}
        />
        <div className="catalog-review-form__meta">
          <span>{comment.trim().length} / min. 10 karakter</span>
        </div>
        {errors.comment && (
          <span className="catalog-review-form__error" role="alert">
            {errors.comment}
          </span>
        )}
      </div>

      <button type="submit" className="catalog-review-form__submit">
        Simpan Catatan &amp; Ulasan
      </button>
    </form>
  );
}
