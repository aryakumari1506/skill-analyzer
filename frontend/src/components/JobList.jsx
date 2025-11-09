import React, { useEffect, useState } from 'react';

const JobList = () => {
    const [jobs, setJobs] = useState([]);

    useEffect(() => {
        const fetchJobs = async () => {
            const response = await fetch('/api/get-jobs');
            const data = await response.json();
            setJobs(data);
        };
        fetchJobs();
    }, []);

    return (
        <div className="job-list">
            <h3>Available Jobs</h3>
            {jobs.map(job => (
                <div key={job.id} className="job-card">
                    <h4>{job.title}</h4>
                    <p>{job.description}</p>
                    <div className="skills">
                        {job.required_skills.map(skill => (
                            <span key={skill} className="skill-tag">{skill}</span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default JobList;