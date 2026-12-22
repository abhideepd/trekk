package com.trekk.repo;

import com.trekk.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByOrderByCreatedAtDesc();
    List<Booking> findByHikerIdOrderByCreatedAtDesc(Long hikerId);
    boolean existsByTrekIdAndBookingStatus(Long trekId, String bookingStatus);
}

