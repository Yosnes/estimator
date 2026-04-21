'use client';

import { useState } from 'react';

const initialState = {
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  projectName: '',
  projectAddress: '',
  jobType: 'replacement',
  roofMaterial: 'architectural_asphalt',
  squares: 30,
  pitchMultiplierBand: 'medium',
  stories: '1',
  tearOff: 'yes',
  deckingRepairAllowanceSheets: 5,
  underlaymentType: 'synthetic',
  ridgeVentLinearFeet: 60,
  dripEdgeLinearFeet: 180,
  flashingCount: 8,
  skylightCount: 0,
  chimneyFlashing: 'no',
  disposalNeeded: 'yes',
  accessComplexity: 'standard',
  freeNotes: ''
};

export function RoofingEstimateForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);
      const response = await fetch('/api/submit-estimate', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.error || 'Submission failed');
      }

      const data = await response.json();
      window.location.href = `/success?project=${encodeURIComponent(data.projectName)}&sheet=${encodeURIComponent(data.sheetUrl)}&folder=${encodeURIComponent(data.folderId)}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="badge">Roofing-only v1</div>
      <h1 className="section-title">Roofing estimate intake</h1>
      <p className="lead" style={{ fontSize: 16 }}>
        Use structured dropdowns for pricing logic and the notes field for unusual site conditions.
        Upload photos, inspection reports, or PDFs as needed.
      </p>

      <div className="form-grid">
        <label>
          Client name
          <input name="clientName" defaultValue={initialState.clientName} required />
        </label>
        <label>
          Client email
          <input type="email" name="clientEmail" defaultValue={initialState.clientEmail} required />
        </label>
        <label>
          Client phone
          <input name="clientPhone" defaultValue={initialState.clientPhone} />
        </label>
        <label>
          Project name
          <input name="projectName" defaultValue={initialState.projectName} required />
        </label>
        <label className="full">
          Project address
          <input name="projectAddress" defaultValue={initialState.projectAddress} required />
        </label>
        <label>
          Job type
          <select name="jobType" defaultValue={initialState.jobType}>
            <option value="replacement">Replacement</option>
            <option value="repair">Repair</option>
            <option value="inspection">Inspection</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Roof material
          <select name="roofMaterial" defaultValue={initialState.roofMaterial}>
            <option value="architectural_asphalt">Architectural asphalt</option>
            <option value="premium_asphalt">Premium asphalt</option>
            <option value="metal">Metal</option>
            <option value="tile">Tile</option>
            <option value="tpo">TPO</option>
            <option value="modified_bitumen">Modified bitumen</option>
          </select>
        </label>
        <label>
          Roof size (squares)
          <input type="number" name="squares" min="1" step="0.5" defaultValue={initialState.squares} required />
        </label>
        <label>
          Pitch / complexity
          <select name="pitchMultiplierBand" defaultValue={initialState.pitchMultiplierBand}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="steep">Steep</option>
            <option value="very_steep">Very steep</option>
          </select>
        </label>
        <label>
          Stories
          <select name="stories" defaultValue={initialState.stories}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </label>
        <label>
          Tear-off required
          <select name="tearOff" defaultValue={initialState.tearOff}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <label>
          Decking repair allowance (sheets)
          <input type="number" name="deckingRepairAllowanceSheets" min="0" defaultValue={initialState.deckingRepairAllowanceSheets} />
        </label>
        <label>
          Underlayment
          <select name="underlaymentType" defaultValue={initialState.underlaymentType}>
            <option value="synthetic">Synthetic</option>
            <option value="felt_15">15 lb felt</option>
            <option value="felt_30">30 lb felt</option>
            <option value="ice_water">Ice & water</option>
          </select>
        </label>
        <label>
          Ridge vent (linear feet)
          <input type="number" name="ridgeVentLinearFeet" min="0" defaultValue={initialState.ridgeVentLinearFeet} />
        </label>
        <label>
          Drip edge (linear feet)
          <input type="number" name="dripEdgeLinearFeet" min="0" defaultValue={initialState.dripEdgeLinearFeet} />
        </label>
        <label>
          Flashing count
          <input type="number" name="flashingCount" min="0" defaultValue={initialState.flashingCount} />
        </label>
        <label>
          Skylight count
          <input type="number" name="skylightCount" min="0" defaultValue={initialState.skylightCount} />
        </label>
        <label>
          Chimney flashing
          <select name="chimneyFlashing" defaultValue={initialState.chimneyFlashing}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <label>
          Disposal needed
          <select name="disposalNeeded" defaultValue={initialState.disposalNeeded}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
        <label>
          Access complexity
          <select name="accessComplexity" defaultValue={initialState.accessComplexity}>
            <option value="easy">Easy</option>
            <option value="standard">Standard</option>
            <option value="difficult">Difficult</option>
          </select>
        </label>
        <label className="full">
          Free notes
          <textarea name="freeNotes" defaultValue={initialState.freeNotes} placeholder="Anything unusual: steep access, active leaks, decking concerns, insurance notes, HOA requirements, etc." />
        </label>
        <label className="full">
          Upload photos or documents
          <input type="file" name="attachments" multiple accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" />
          <span className="help">Recommended for photos, inspection reports, drone images, and PDFs.</span>
        </label>
      </div>

      {error ? <p style={{ color: '#b42318', fontWeight: 700 }}>{error}</p> : null}

      <div className="btn-row">
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating draft estimate…' : 'Submit roofing estimate'}
        </button>
      </div>
    </form>
  );
}
