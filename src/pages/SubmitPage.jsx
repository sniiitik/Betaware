import { useSubmissionForm } from '../features/submissions/useSubmissionForm';
import { Icon } from '../components/Icon';

const submissionChecklist = [
  'Product name, short tagline, and live URL',
  'A clear explanation of what the product does',
  'Founding team and launch assets',
  'Category, pricing, and launch goals',
];

export function SubmitPage({ categories, onSubmitted, user }) {
  const {
    form,
    error,
    isSubmitting,
    isUploading,
    isSuccess,
    submit,
    updateField,
    uploadLogo,
    uploadScreenshots,
    removeLogo,
    removeScreenshot,
  } = useSubmissionForm(categories[0]?.slug, onSubmitted);

  if (!user) {
    return (
      <main className="stack-page">
        <section className="panel status-panel">
          <p className="eyebrow">LOGIN REQUIRED</p>
          <h2>You need an account before submitting a startup.</h2>
        </section>
      </main>
    );
  }

  return (
    <main className="stack-page">
      <section className="submit-layout brutal-grid">
        <article className="submit-copy">
          <p className="eyebrow">FOUNDER INTAKE</p>
          <h1>Submit your launch to Betaware.</h1>
          <p className="detail-description">
            Build a profile people can understand in seconds. Strong visuals and
            specific copy help our editors present your product properly.
          </p>

          <div className="checklist">
            {submissionChecklist.map((item) => (
              <div className="check-item" key={item}>
                <span className="check-mark"><Icon name="check" size={17} /></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </article>

        <form className="submit-form" onSubmit={submit}>
          <div className="form-section-heading">
            <span>01</span>
            <div><strong>Product basics</strong><small>What you built and where it lives.</small></div>
          </div>
          <label>
            Product Name
            <input
              name="productName"
              onChange={updateField}
              placeholder="Betaware Labs"
              type="text"
              value={form.productName}
            />
          </label>
          <label>
            Tagline
            <input
              name="tagline"
              onChange={updateField}
              placeholder="A startup launchboard with teeth."
              type="text"
              value={form.tagline}
            />
          </label>
          <label>
            Website
            <input
              name="website"
              onChange={updateField}
              placeholder="yourproduct.com"
              type="text"
              value={form.website}
            />
          </label>
          <label>
            Makers
            <input
              name="makers"
              onChange={updateField}
              placeholder="Jane Doe, John Doe"
              type="text"
              value={form.makers}
            />
          </label>
          <label>
            Topics
            <input
              name="topics"
              onChange={updateField}
              placeholder="Health tech, AI assistant, Wellness"
              type="text"
              value={form.topics}
            />
            <small>Separate up to eight topics with commas.</small>
          </label>
          <label>
            Category
            <select name="category" onChange={updateField} value={form.category}>
              {Object.entries(
                categories.reduce((groups, category) => {
                  const key = category.group?.name || 'General';
                  if (!groups[key]) {
                    groups[key] = [];
                  }
                  groups[key].push(category);
                  return groups;
                }, {}),
              ).map(([groupName, groupCategories]) => (
                <optgroup key={groupName} label={groupName}>
                  {groupCategories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            What are you launching?
            <textarea
              name="description"
              onChange={updateField}
              placeholder="Give us the sharp version of what your product does."
              rows="6"
              value={form.description}
            />
          </label>

          <div className="form-section-heading">
            <span>02</span>
            <div><strong>Launch media</strong><small>Real product visuals only. No stock imagery.</small></div>
          </div>

          <div className="asset-field">
            <div className="asset-field-copy">
              <strong>Product logo</strong>
              <small>Required. Square image recommended, up to 5 MB.</small>
            </div>
            {form.logoUrl ? (
              <div className="logo-preview">
                <img alt="Uploaded product logo" src={form.logoUrl} />
                <button aria-label="Remove logo" onClick={removeLogo} type="button">
                  <Icon name="trash" size={18} />
                </button>
              </div>
            ) : (
              <label className="upload-dropzone upload-dropzone-logo">
                <Icon name="upload" size={24} />
                <span>{isUploading ? 'UPLOADING...' : 'CHOOSE LOGO'}</span>
                <input accept="image/jpeg,image/png,image/webp,image/gif" disabled={isUploading} onChange={uploadLogo} type="file" />
              </label>
            )}
          </div>

          <div className="asset-field">
            <div className="asset-field-copy">
              <strong>Product screenshots</strong>
              <small>Required. Add 1-4 landscape screenshots, up to 5 MB each.</small>
            </div>
            {form.screenshots.length > 0 && (
              <div className="screenshot-previews">
                {form.screenshots.map((screenshot, index) => (
                  <div className="screenshot-preview" key={screenshot}>
                    <img alt={`Product screenshot ${index + 1}`} src={screenshot} />
                    <button aria-label={`Remove screenshot ${index + 1}`} onClick={() => removeScreenshot(screenshot)} type="button">
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {form.screenshots.length < 4 && (
              <label className="upload-dropzone">
                <Icon name="image" size={24} />
                <span>{isUploading ? 'UPLOADING...' : 'ADD SCREENSHOTS'}</span>
                <small>{4 - form.screenshots.length} slot{4 - form.screenshots.length === 1 ? '' : 's'} remaining</small>
                <input accept="image/jpeg,image/png,image/webp,image/gif" disabled={isUploading} multiple onChange={uploadScreenshots} type="file" />
              </label>
            )}
          </div>

          <button className="button button-primary" disabled={isSubmitting || isUploading} type="submit">
            {isSubmitting ? 'SENDING...' : 'SEND FOR REVIEW'}
          </button>
          {isSuccess && (
            <p className="form-message success-message">
              Submission received. You can follow its review status from your profile.
            </p>
          )}
          {error && <p className="form-message error-message">{error}</p>}
        </form>
      </section>
    </main>
  );
}
