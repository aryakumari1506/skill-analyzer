from flask import Blueprint, request, jsonify
from models import JobPosting, User
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

jobs = Blueprint('jobs', __name__)

@jobs.route('/api/jobs', methods=['POST'])
@jwt_required()
def create_job():
    current_user = get_jwt_identity()
    # Check if user is an employer
    user = User.objects(id=current_user).first()
    if not user or user.user_type != 'employer':
        return jsonify({'error': 'Only employers can post jobs'}), 403

    data = request.get_json()
    
    try:
        job = JobPosting(
            title=data['title'],
            company=data['company'],
            description=data['description'],
            requirements=data['requirements'],
            salary_range=data.get('salary_range'),
            location=data.get('location'),
            remote=data.get('remote', False),
            employer_id=current_user,
            status='active',
            created_at=datetime.utcnow()
        )
        job.save()
        return jsonify({'message': 'Job posted successfully', 'job_id': str(job.id)}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@jobs.route('/api/jobs', methods=['GET'])
@jwt_required()
def get_jobs():
    current_user = get_jwt_identity()
    user = User.objects(id=current_user).first()
    
    # Get query parameters
    company = request.args.get('company')
    location = request.args.get('location')
    remote = request.args.get('remote')
    
    # Build query
    query = {'status': 'active'}
    if company:
        query['company'] = company
    if location:
        query['location'] = location
    if remote:
        query['remote'] = bool(remote)
        
    # If employer, option to show only their posts
    show_mine = request.args.get('show_mine', False)
    if show_mine and user.user_type == 'employer':
        query['employer_id'] = current_user
    
    jobs = JobPosting.objects(**query).order_by('-created_at')
    
    return jsonify([{
        'id': str(job.id),
        'title': job.title,
        'company': job.company,
        'description': job.description,
        'requirements': job.requirements,
        'salary_range': job.salary_range,
        'location': job.location,
        'remote': job.remote,
        'created_at': job.created_at.isoformat()
    } for job in jobs]), 200

@jobs.route('/api/jobs/<job_id>', methods=['PUT'])
@jwt_required()
def update_job(job_id):
    current_user = get_jwt_identity()
    user = User.objects(id=current_user).first()
    
    if not user or user.user_type != 'employer':
        return jsonify({'error': 'Only employers can update jobs'}), 403
        
    job = JobPosting.objects(id=job_id, employer_id=current_user).first()
    if not job:
        return jsonify({'error': 'Job not found or unauthorized'}), 404
        
    data = request.get_json()
    allowed_fields = ['title', 'description', 'requirements', 
                     'salary_range', 'location', 'remote', 'status']
                     
    for field in allowed_fields:
        if field in data:
            setattr(job, field, data[field])
            
    job.save()
    return jsonify({'message': 'Job updated successfully'}), 200

@jobs.route('/api/jobs/<job_id>', methods=['DELETE'])
@jwt_required()
def delete_job(job_id):
    current_user = get_jwt_identity()
    user = User.objects(id=current_user).first()
    
    if not user or user.user_type != 'employer':
        return jsonify({'error': 'Only employers can delete jobs'}), 403
        
    job = JobPosting.objects(id=job_id, employer_id=current_user).first()
    if not job:
        return jsonify({'error': 'Job not found or unauthorized'}), 404
        
    # Soft delete by setting status to 'inactive'
    job.status = 'inactive'
    job.save()
    return jsonify({'message': 'Job deleted successfully'}), 200

@jobs.route('/api/jobs/search', methods=['GET'])
@jwt_required()
def search_jobs():
    search_term = request.args.get('q', '')
    
    # Search in title, description, and requirements
    jobs = JobPosting.objects(
        status='active'
    ).filter(
        __raw__={
            '$or': [
                {'title': {'$regex': search_term, '$options': 'i'}},
                {'description': {'$regex': search_term, '$options': 'i'}},
                {'requirements': {'$regex': search_term, '$options': 'i'}}
            ]
        }
    ).order_by('-created_at')
    
    return jsonify([{
        'id': str(job.id),
        'title': job.title,
        'company': job.company,
        'description': job.description,
        'requirements': job.requirements,
        'salary_range': job.salary_range,
        'location': job.location,
        'remote': job.remote,
        'created_at': job.created_at.isoformat()
    } for job in jobs]), 200