import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeApi } from '../../services/api';

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    department: '',
    role: '',
    status: 'active',
    employee_id: '',
    employment_type: 'full_time',
    location: '',
    reporting_manager_id: '',
    joined_date: '',
    date_of_birth: '',
    bio: '',
    avatar_url: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [dropdownsLoading, setDropdownsLoading] = useState(true);
  const [showCustomLocation, setShowCustomLocation] = useState(false);
  const [customLocation, setCustomLocation] = useState('');
  const [notification, setNotification] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  const employmentTypes = [
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'intern', label: 'Intern' },
    { value: 'freelance', label: 'Freelance' }
  ];

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' }
  ];

  // Fetch dropdown data from APIs
  const fetchDropdownData = useCallback(async () => {
    try {
      setDropdownsLoading(true);
      const [departmentsData, rolesData, locationsData, employeesData] = await Promise.all([
        employeeApi.getDepartments(),
        employeeApi.getRoles(),
        employeeApi.getLocations(),
        employeeApi.getEmployeeIdsNames()
      ]);

      setDepartments(departmentsData.departments || []);
      setRoles(rolesData.roles || []);
      setLocations(locationsData.locations || []);
      setEmployees(employeesData.employees || []);
    } catch (err) {
      console.error('Error fetching dropdown data:', err);
      // Fallback for employees if API fails
      if (err.message && err.message.includes('employee_ids_names')) {
        console.warn('Employee IDs/Names API failed, manager selection will be unavailable');
        setEmployees([]);
      }
    } finally {
      setDropdownsLoading(false);
    }
  }, []);

  // Load dropdown data on component mount
  useEffect(() => {
    fetchDropdownData();
  }, [fetchDropdownData]);

  // Load employee data for editing
  useEffect(() => {
    const loadEmployeeData = async () => {
      if (isEdit && id && !dropdownsLoading) {
        try {
          setLoading(true);
          console.log('Loading employee data for ID:', id);
          const response = await employeeApi.getEmployee(id);
          console.log('API response:', response);
          
          // Extract employee data from the response
          const employeeData = response.employee || response;
          console.log('Employee data:', employeeData);
          
          // Check if employee data is empty
          if (!employeeData || Object.keys(employeeData).length === 0) {
            setNotification({
              type: 'error',
              title: 'Employee Not Found!',
              message: 'The requested employee could not be found.'
            });
            setLoading(false);
            return;
          }
          
          // Update form data with loaded employee data
          setFormData({
            full_name: employeeData.full_name || employeeData.employee_name || '',
            email: employeeData.email || '',
            phone: employeeData.phone || '',
            department: employeeData.department || '',
            role: employeeData.role || '',
            status: employeeData.status || 'active',
            employee_id: employeeData.employee_id || '',
            employment_type: employeeData.employment_type || 'full_time',
            location: employeeData.location || '',
            reporting_manager_id: employeeData.reporting_manager_id || '',
            joined_date: employeeData.joined_date ? employeeData.joined_date.split('T')[0] : '',
            date_of_birth: employeeData.date_of_birth ? employeeData.date_of_birth.split('T')[0] : '',
            bio: employeeData.bio || '',
            avatar_url: employeeData.avatar_url || ''
          });
          
          console.log('Form data updated successfully');

        } catch (err) {
          console.error('Error loading employee data:', err);
          setNotification({
            type: 'error',
            title: 'Error!',
            message: 'Failed to load employee data. Please try again.'
          });
        } finally {
          setLoading(false);
        }
      }
    };

    loadEmployeeData();
  }, [isEdit, id, dropdownsLoading]);

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [notification]);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    if (value === 'custom') {
      setShowCustomLocation(true);
      setFormData({
        ...formData,
        location: customLocation
      });
    } else {
      setShowCustomLocation(false);
      setFormData({
        ...formData,
        location: value
      });
    }
  };

  const handleCustomLocationChange = (e) => {
    const value = e.target.value;
    setCustomLocation(value);
    setFormData({
      ...formData,
      location: value
    });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setNotification(null);
    
    try {
      let response;
      if (isEdit) {
        response = await employeeApi.updateEmployee(id, formData);
        console.log('Employee updated:', response);
      } else {
        response = await employeeApi.createEmployee(formData);
        console.log('Employee created:', response);
      }
      
      // Show success message
      setIsSuccess(true);
      setNotification({
        type: 'success',
        title: 'Success!',
        message: `Employee "${formData.full_name}" has been ${isEdit ? 'updated' : 'created'} successfully.`,
      });
      
      // Navigate after a short delay to show the message
      setTimeout(() => {
        navigate('/employees');
      }, 2000);
      
    } catch (err) {
      console.error(`Error ${isEdit ? 'updating' : 'creating'} employee:`, err);
      
      let errorMessage = `Failed to ${isEdit ? 'update' : 'create'} employee. Please try again.`;
      if (err.response && err.response.data && err.response.data.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setNotification({
        type: 'error',
        title: 'Error!',
        message: errorMessage,
      });
      
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/employees');
  };

  // Loading state for edit mode
  if (loading && isEdit) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Employee</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Loading employee information...
          </p>
        </div>
        <div className="text-center py-12">
          <svg className="animate-spin mx-auto h-12 w-12 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">Loading employee data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Employee' : 'Add New Employee'}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {isEdit ? 'Update employee information' : 'Add a new employee to the system'}
          </p>
        </div>
        <button
          onClick={handleCancel}
          className="btn-secondary"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Cancel
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`rounded-md p-4 ${
          notification.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {notification.type === 'success' ? (
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <h3 className={`text-sm font-medium ${
                notification.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {notification.title}
              </h3>
              <div className={`mt-2 text-sm ${
                notification.type === 'success' ? 'text-green-700' : 'text-red-700'
              }`}>
                <p>{notification.message}</p>
              </div>
            </div>
            <div className="ml-auto pl-3">
              <div className="-mx-1.5 -my-1.5">
                <button
                  onClick={() => setNotification(null)}
                  className={`inline-flex rounded-md p-1.5 ${
                    notification.type === 'success' 
                      ? 'text-green-500 hover:bg-green-100' 
                      : 'text-red-500 hover:bg-red-100'
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    notification.type === 'success' ? 'focus:ring-green-600' : 'focus:ring-red-600'
                  }`}
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-6">
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  placeholder="Enter full name"
                />
              </div>

              {/* Employee ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Employee ID *
                </label>
                <input
                  type="text"
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  placeholder="Enter employee ID"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  placeholder="Enter email address"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  placeholder="Enter phone number"
                />
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleInputChange}
                  className="input-field"
                  max={new Date().toISOString().split('T')[0]} // Prevent future dates
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-6">
              Work Information
            </h3>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Department *
                </label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  disabled={dropdownsLoading}
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Role *
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                  disabled={dropdownsLoading}
                >
                  <option value="">Select Role</option>
                  {roles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              {/* Employment Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Employment Type *
                </label>
                <select
                  name="employment_type"
                  value={formData.employment_type}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  {employmentTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status *
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Join Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Join Date *
                </label>
                <input
                  type="date"
                  name="joined_date"
                  value={formData.joined_date}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location *
                </label>
                <select
                  value={showCustomLocation ? 'custom' : formData.location}
                  onChange={handleLocationChange}
                  required
                  className="input-field"
                  disabled={dropdownsLoading}
                >
                  <option value="">Select Location</option>
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                  <option value="custom">🎯 Add Custom Location</option>
                </select>
                {showCustomLocation && (
                  <input
                    type="text"
                    value={customLocation}
                    onChange={handleCustomLocationChange}
                    className="input-field mt-2"
                    placeholder="Enter custom location"
                    required
                  />
                )}
              </div>

              {/* Reporting Manager */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reporting Manager
                </label>
                <select
                  name="reporting_manager_id"
                  value={formData.reporting_manager_id}
                  onChange={handleInputChange}
                  className="input-field"
                  disabled={dropdownsLoading}
                >
                  <option value="">Select Reporting Manager</option>
                  {employees.map(employee => (
                    <option key={employee.employee_id} value={employee.employee_id}>
                      {employee.employee_id} - {employee.full_name}
                    </option>
                  ))}
                </select>
                {dropdownsLoading && (
                  <p className="text-sm text-gray-500 mt-1">Loading managers...</p>
                )}
              </div>

            </div>
          </div>
        </div>

        <div className="card">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-6">
              Additional Information
            </h3>
            
            <div className="grid grid-cols-1 gap-6">
              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Bio *
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={4}
                  required
                  className="input-field"
                  placeholder="Enter employee bio or additional notes"
                />
              </div>

              {/* Avatar URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Avatar URL
                </label>
                <input
                  type="url"
                  name="avatar_url"
                  value={formData.avatar_url}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter avatar/profile picture URL (optional)"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={isSuccess ? "bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium" : "btn-primary"}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              isSuccess ? (
                <>
                  <svg className="w-5 h-5 mr-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Employee {isEdit ? 'Updated!' : 'Created!'}
                </>
              ) : (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 818-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              )
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {isEdit ? 'Update Employee' : 'Create Employee'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
