import React from 'react';
import JobPosting from './JobPosting';

const EmployerDashboard = () => {
    return (
        <div className="employer-dashboard">
            <h2>Employer Dashboard</h2>
            <JobPosting />
            {/* Add more employer features here */}
        </div>
    );
};

export default EmployerDashboard;