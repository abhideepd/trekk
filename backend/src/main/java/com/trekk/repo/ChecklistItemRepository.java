package com.trekk.repo;

import com.trekk.model.ChecklistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChecklistItemRepository extends JpaRepository<ChecklistItem, Long> {
    List<ChecklistItem> findByHikerIdOrderByCategoryAscIdAsc(Long hikerId);
}

