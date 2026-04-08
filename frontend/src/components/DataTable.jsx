import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const DataTable = ({ 
  data, 
  columns, 
  searchable = true, 
  pagination = true,
  itemsPerPage = 10,
  searchPlaceholder = "Search..."
}) => {
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  // Filter Data
  const filteredData = useMemo(() => {
    if (!searchable || !search) return data;
    return data.filter(item => {
      return columns.some(col => {
        if (!col.accessor) return false;
        const val = item[col.accessor];
        return val && String(val).toLowerCase().includes(search.toLowerCase());
      });
    });
  }, [data, search, searchable, columns]);

  // Sort Data
  const sortedData = useMemo(() => {
    let sortableItems = [...filteredData];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [filteredData, sortConfig]);

  // Pagination bounds
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;
    const start = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(start, start + itemsPerPage);
  }, [sortedData, pagination, currentPage, itemsPerPage]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  // Reset page when searching
  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="datatable-container" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {searchable && (
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f9fafb', padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
          <Search size={16} color="#6b7280" style={{ marginRight: '0.5rem' }} />
          <input 
            type="text" 
            placeholder={searchPlaceholder} 
            value={search} 
            onChange={handleSearch} 
            style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, fontSize: '0.9rem' }} 
          />
        </div>
      )}

      <div style={{ overflowX: 'auto', border: '1px solid #e5e7eb', borderRadius: '6px' }}>
        <table className="table" style={{ width: '100%', minWidth: '800px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff', textAlign: 'left' }}>
              {columns.map((col, idx) => (
                <th key={idx} style={{ padding: '0.75rem 1rem', cursor: col.sortable ? 'pointer' : 'default' }} onClick={() => col.sortable && requestSort(col.accessor)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {col.header}
                    {col.sortable && sortConfig.key === col.accessor && (
                      sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? paginatedData.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: '1px solid #e5e7eb' }}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex} style={{ padding: '0.75rem 1rem', verticalAlign: 'middle' }}>
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            )) : (
              <tr>
                <td colSpan={columns.length} style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                  No data points located corresponding with constraints.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedData.length)} of {sortedData.length} records
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
              disabled={currentPage === 1}
              style={{ padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0 0.5rem', fontWeight: 600 }}>{currentPage} / {totalPages}</span>
            <button 
              className="btn btn-secondary" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
              disabled={currentPage === totalPages}
              style={{ padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default DataTable;
