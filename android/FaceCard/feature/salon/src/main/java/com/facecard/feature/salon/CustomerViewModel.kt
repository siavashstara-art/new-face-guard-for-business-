package com.facecard.feature.salon

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.facecard.core.data.repository.CustomerRepository
import com.facecard.core.data.repository.VisitRepository
import com.facecard.core.model.Customer
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CustomerUiState(
    val customers: List<Customer> = emptyList(),
    val searchQuery: String = "",
    val selectedFilter: CustomerFilter = CustomerFilter.ALL,
    val isLoading: Boolean = false,
    val errorMessage: String? = null
)

enum class CustomerFilter { ALL, VIP, MEN, WOMEN, OVERDUE }

@HiltViewModel
class CustomerViewModel @Inject constructor(
    private val customerRepository: CustomerRepository,
    private val visitRepository: VisitRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(CustomerUiState(isLoading = true))
    val uiState: StateFlow<CustomerUiState> = _uiState.asStateFlow()

    init {
        loadCustomers()
    }

    private fun loadCustomers() {
        viewModelScope.launch {
            customerRepository.getAllCustomers()
                .catch { ex -> _uiState.update { it.copy(isLoading = false, errorMessage = ex.message) } }
                .collect { list ->
                    _uiState.update { it.copy(customers = list, isLoading = false, errorMessage = null) }
                }
        }
    }

    fun onSearchQueryChanged(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun onFilterSelected(filter: CustomerFilter) {
        _uiState.update { it.copy(selectedFilter = filter) }
    }

    fun saveCustomer(customer: Customer) {
        viewModelScope.launch {
            customerRepository.saveCustomer(customer)
        }
    }

    fun deleteCustomer(customerId: String) {
        viewModelScope.launch {
            customerRepository.deleteCustomerWithSafeguard(customerId, forcePermanent = false)
        }
    }
}
