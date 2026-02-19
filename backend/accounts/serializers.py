"""
Serializers for accounts app REST API
"""

from rest_framework import serializers
from django.contrib.auth import authenticate
from accounts.models import CustomUser, NotificationPreference


class UserSerializer(serializers.ModelSerializer):
    """Serializer for CustomUser model"""
    
    role_display = serializers.CharField(
        source='get_role_display',
        read_only=True
    )
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'role_display', 'phone_number', 'department',
            'is_notification_enabled', 'sms_notification_enabled',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserDetailSerializer(UserSerializer):
    """Extended serializer for user detail views"""
    
    is_admin = serializers.SerializerMethodField()
    is_operator = serializers.SerializerMethodField()
    is_viewer = serializers.SerializerMethodField()
    
    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + [
            'is_admin', 'is_operator', 'is_viewer'
        ]
    
    def get_is_admin(self, obj):
        return obj.is_admin()
    
    def get_is_operator(self, obj):
        return obj.is_operator()
    
    def get_is_viewer(self, obj):
        return obj.is_viewer()


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating new users"""
    
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        help_text='Password must be at least 8 characters'
    )
    password_confirm = serializers.CharField(
        write_only=True,
        help_text='Confirm password'
    )
    
    class Meta:
        model = CustomUser
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'role', 'phone_number',
            'department', 'is_notification_enabled'
        ]
    
    def validate(self, data):
        """Validate password confirmation"""
        if data.get('password') != data.pop('password_confirm'):
            raise serializers.ValidationError("Passwords do not match")
        return data
    
    def validate_username(self, value):
        """Check if username already exists"""
        if CustomUser.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value
    
    def validate_email(self, value):
        """Check if email already exists"""
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value
    
    def create(self, validated_data):
        """Create user with password"""
        user = CustomUser.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'viewer'),
            phone_number=validated_data.get('phone_number'),
            department=validated_data.get('department'),
            is_notification_enabled=validated_data.get('is_notification_enabled', True),
        )
        # Create notification preference
        NotificationPreference.objects.create(user=user)
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user details"""
    
    class Meta:
        model = CustomUser
        fields = [
            'email', 'first_name', 'last_name', 'phone_number',
            'department', 'is_notification_enabled', 'sms_notification_enabled'
        ]


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password"""
    
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )
    new_password_confirm = serializers.CharField(write_only=True)
    
    def validate(self, data):
        """Validate password confirmation and old password"""
        if data.get('new_password') != data.pop('new_password_confirm'):
            raise serializers.ValidationError("New passwords do not match")
        
        user = self.context['request'].user
        if not user.check_password(data['old_password']):
            raise serializers.ValidationError("Old password is incorrect")
        
        return data


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        """Authenticate user"""
        user = authenticate(
            username=data.get('username'),
            password=data.get('password')
        )
        if not user:
            raise serializers.ValidationError("Invalid credentials")
        data['user'] = user
        return data


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer for NotificationPreference model"""
    
    class Meta:
        model = NotificationPreference
        fields = [
            'id', 'user', 'email_enabled', 'sms_enabled', 'in_app_enabled',
            'notify_critical', 'notify_warning', 'notify_info',
            'quiet_hours_start', 'quiet_hours_end', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'updated_at']
