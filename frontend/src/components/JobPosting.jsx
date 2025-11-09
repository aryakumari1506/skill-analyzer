import React, { useState } from 'react';

const JobPosting = () => {
  const [jobData, setJobData] = useState({
    title: '',
    description: '',
    required_skills: []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/post-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(jobData)
      });
      if (response.ok) {
        alert('Job posted successfully!');
        setJobData({ title: '', description: '', required_skills: [] });
      }
    } catch (error) {
      console.error('Error posting job:', error);
    }
  };

  return (
    <div className="job-posting-form">
      <h2>Post a New Job</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Job Title"
          value={jobData.title}
          onChange={(e) => setJobData({...jobData, title: e.target.value})}
        />
        <textarea
          placeholder="Job Description"
          value={jobData.description}
          onChange={(e) => setJobData({...jobData, description: e.target.value})}
        />
        <input
          type="text"
          placeholder="Required Skills (comma-separated)"
          onChange={(e) => setJobData({
            ...jobData,
            required_skills: e.target.value.split(',').map(skill => skill.trim())
          })}
        />
        <button type="submit">Post Job</button>
      </form>
    </div>
  );
};

export default JobPosting;