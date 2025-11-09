# from flask import Blueprint, request, jsonify
# from flask_jwt_extended import create_access_token
# from models import User

# auth_bp = Blueprint('auth', __name__)

# @auth_bp.route('/api/auth/login', methods=['POST'])
# def login():
#     try:
#         data = request.get_json()
#         print("Login attempt:", {
#             'email': data.get('email'),
#             'userType': data.get('userType')
#         })  # Debug log

#         # Find user using mongoengine
#         user = User.objects(email=data['email']).first()
        
#         if not user:
#             return jsonify({
#                 "ok": False,
#                 "message": "User not found"
#             }), 401

#         if user.user_type != data['userType']:
#             return jsonify({
#                 "ok": False,
#                 "message": f"Invalid user type. Account is registered as {user.user_type}"
#             }), 401

#         # For test accounts, use direct password comparison
#         if data['password'] != 'employee123':  # Only for testing!
#             return jsonify({
#                 "ok": False,
#                 "message": "Invalid password"
#             }), 401

#         token = create_access_token(identity=str(user.id))
        
#         return jsonify({
#             "ok": True,
#             "access_token": token,
#             "user": {
#                 "id": str(user.id),
#                 "email": user.email,
#                 "userType": user.user_type,
#                 "company_name": user.company_name
#             }
#         }), 200

#     except Exception as e:
#         print("Login error:", str(e))
#         return jsonify({
#             "ok": False,
#             "message": "Server error during login"
#         }), 500


@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        print(f"Login attempt: email={data.get('email')}, userType={data.get('userType')}")

        # Find user
        user = User.objects(email=data.get('email')).first()
        
        if not user:
            print(f"User not found: {data.get('email')}")
            return jsonify({
                "ok": False,
                "message": "User not found"
            }), 401

        print(f"Found user: {user.email}, type={user.user_type}")

        # Verify user type
        if user.user_type != data.get('userType'):
            print(f"User type mismatch: expected {data.get('userType')}, got {user.user_type}")
            return jsonify({
                "ok": False,
                "message": f"Invalid user type. Account is registered as {user.user_type}"
            }), 401

        # Verify the password using check_password_hash
        if not check_password_hash(user.password, data.get('password')):
            print("Invalid password")
            return jsonify({
                "ok": False,
                "message": "Invalid password"
            }), 401

        # Create token
        token = create_access_token(identity=str(user.id))
        
        return jsonify({
            "ok": True,
            "access_token": token,
            "user": {
                "id": str(user.id),
                "email": user.email,
                "userType": user.user_type,
                "company_name": user.company_name
            }
        }), 200

    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({
            "ok": False,
            "message": "Server error during login"
        }), 500